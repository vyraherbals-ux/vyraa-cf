/**
 * Phone sign-in for the wishlist (optional: guests keep a device-only wishlist in localStorage).
 *
 * Same OTP provider as the production login (MessageCentral: POST /verification/v3/send, GET /verification/v3/validateOtp),
 * called straight from the edge so the shopper never leaves the storefront host. A verified phone gets a signed,
 * HttpOnly session cookie; the wishlist is stored per verified 10-digit mobile in public.wishlists (service role only).
 * No password account is created here and no row is written to public.users.
 *
 *   POST /api/auth/otp/send    { phone }                              -> { verificationId }
 *   POST /api/auth/otp/verify  { phone, verificationId, code, guest? } -> sets cookie, returns { phone, skus }
 *   GET  /api/auth/me                                                  -> { loggedIn, phone? }
 *   POST /api/auth/logout
 *   GET  /api/wishlist                                                 -> { skus }
 *   POST /api/wishlist         { add?: sku[], remove?: sku[] }         -> { skus }
 */
import type { Context, Hono } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import type { Bindings } from './env'
import { adminDb, rest, select } from './lib/supa'
import { productBySlug, canonicalSlug } from './lib/catalog'

type App = Hono<{ Bindings: Bindings }>
type Ctx = Context<{ Bindings: Bindings }>

const COOKIE = 'vyra_sess'
const TTL_S = 60 * 60 * 24 * 30
const MAX_SKUS = 100
const enc = new TextEncoder()
const b64u = (b: ArrayBuffer | Uint8Array) => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const unb64u = (s: string) => { const t = s.replace(/-/g, '+').replace(/_/g, '/'); const r = atob(t + '='.repeat((4 - (t.length % 4)) % 4)); return Uint8Array.from(r, (ch) => ch.charCodeAt(0)) }

/** 10-digit Indian mobile from any common format, or null (same rule as the admin backend). */
export const cleanMobile = (raw: unknown): string | null => {
  const d = String(raw ?? '').replace(/\D/g, ''), t = d.length >= 10 ? d.slice(-10) : ''
  return /^[6-9]\d{9}$/.test(t) ? t : null
}
const mask = (p: string) => p.slice(0, 2) + 'XXXXXX' + p.slice(-2)

/* The signing key is derived from the Supabase service-role secret, so no extra secret has to be configured; rotating that key signs everyone out. */
async function hmacKey(env: Bindings, usage: 'sign' | 'verify') {
  const secret = env.SUPABASE_SERVICE_ROLE_KEY || ''
  if (!secret) return null
  const base = await crypto.subtle.digest('SHA-256', enc.encode('vyra-session-v1:' + secret))
  return crypto.subtle.importKey('raw', base, { name: 'HMAC', hash: 'SHA-256' }, false, [usage])
}
export async function signSession(env: Bindings, phone: string, now = Date.now()): Promise<string | null> {
  const k = await hmacKey(env, 'sign'); if (!k) return null
  const body = b64u(enc.encode(JSON.stringify({ p: phone, e: Math.floor(now / 1000) + TTL_S })))
  return body + '.' + b64u(await crypto.subtle.sign('HMAC', k, enc.encode(body)))
}
export async function readSession(env: Bindings, token: string | undefined, now = Date.now()): Promise<string | null> {
  if (!token || token.length > 400) return null
  const [body, sig] = token.split('.'); if (!body || !sig) return null
  const k = await hmacKey(env, 'verify'); if (!k) return null
  let ok = false; try { ok = await crypto.subtle.verify('HMAC', k, unb64u(sig), enc.encode(body)) } catch { ok = false }
  if (!ok) return null
  try { const j = JSON.parse(new TextDecoder().decode(unb64u(body))); return j.e > now / 1000 && cleanMobile(j.p) === j.p ? j.p : null } catch { return null }
}

/* ---------------- MessageCentral (same endpoints the admin backend uses) ---------------- */
const mcBase = (env: Bindings) => (/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(env.MESSAGE_CENTRAL_BASE || '') ? env.MESSAGE_CENTRAL_BASE! : 'https://cpaas.messagecentral.com')
export const otpConfigured = (env: Bindings) => !!(env.MESSAGE_CENTRAL_KEY && env.MESSAGE_CENTRAL_CUSTOMER_ID) && !!env.SUPABASE_SERVICE_ROLE_KEY
let mcToken: { v: string; t: number } | null = null
async function mcAuth(env: Bindings): Promise<string> {
  const key = env.MESSAGE_CENTRAL_KEY || ''
  if (key.startsWith('eyJ')) return key
  if (mcToken && Date.now() - mcToken.t < 30 * 60_000) return mcToken.v
  const r = await fetch(`${mcBase(env)}/auth/v1/authentication/token?customerId=${encodeURIComponent(env.MESSAGE_CENTRAL_CUSTOMER_ID || '')}&key=${encodeURIComponent(key)}&scope=NEW`, { headers: { accept: '*/*' } })
  const j: any = await r.json().catch(() => ({}))
  if (j?.responseCode === 200 && j?.data?.authToken) { mcToken = { v: j.data.authToken, t: Date.now() }; return mcToken.v }
  throw new Error('otp_auth_failed')
}
async function mcSend(env: Bindings, mobile: string): Promise<string> {
  const r = await fetch(`${mcBase(env)}/verification/v3/send?countryCode=91&flowType=SMS&mobileNumber=${mobile}`, { method: 'POST', headers: { authToken: await mcAuth(env), accept: '*/*' } })
  const j: any = await r.json().catch(() => ({}))
  if (j?.responseCode === 200 && j?.data?.verificationId) return String(j.data.verificationId)
  throw new Error('otp_send_failed')
}
async function mcVerify(env: Bindings, verificationId: string, code: string): Promise<boolean> {
  const r = await fetch(`${mcBase(env)}/verification/v3/validateOtp?verificationId=${encodeURIComponent(verificationId)}&code=${encodeURIComponent(code)}`, { headers: { authToken: await mcAuth(env), accept: '*/*' } })
  const j: any = await r.json().catch(() => ({}))
  return j?.responseCode === 200 && j?.data?.verificationStatus === 'VERIFICATION_COMPLETED'
}

/* ---------------- rate limits (per isolate: a speed bump; MessageCentral enforces its own limits too) ---------------- */
const hits = new Map<string, { n: number; t: number }>()
function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now(), h = hits.get(key)
  if (!h || now - h.t > windowMs) { hits.set(key, { n: 1, t: now }); if (hits.size > 5000) for (const [k, v] of hits) if (now - v.t > windowMs) hits.delete(k); return false }
  return ++h.n > max
}
const ipOf = (c: Ctx) => c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || 'anon'

/** State-changing requests must be same-site JSON (blocks cross-site form posts); a present Origin must match the request host. */
function sameSite(c: Ctx): boolean {
  if (!(c.req.header('content-type') || '').toLowerCase().includes('application/json')) return false
  const o = c.req.header('origin'); if (!o) return true
  try { const h = new URL(o).host, me = new URL(c.req.url).host; return h === me || h.replace(/^www\./, '') === me.replace(/^www\./, '') } catch { return false }
}

const validSku = (s: unknown): string | null => {
  if (typeof s !== 'string' || s.length > 80) return null
  const p = productBySlug(canonicalSlug(s)); return p ? p.slug : null
}
const cleanSkus = (v: unknown): string[] => [...new Set((Array.isArray(v) ? v : []).map(validSku).filter((x): x is string => !!x))].slice(0, MAX_SKUS)

async function listSkus(env: Bindings, phone: string): Promise<string[] | null> {
  const db = adminDb(env); if (!db) return null
  const r = await select<{ sku: string }>(db, 'wishlists', `select=sku&phone=eq.${phone}&order=added_at.desc&limit=${MAX_SKUS}`)
  return r.ok ? (r.data || []).map((x) => x.sku) : null
}
async function addSkus(env: Bindings, phone: string, skus: string[]): Promise<boolean> {
  const db = adminDb(env); if (!db || !skus.length) return true
  const r = await rest(db, 'POST', 'wishlists?on_conflict=phone,sku', skus.map((sku) => ({ phone, sku })), 'resolution=ignore-duplicates,return=minimal')
  return r.ok
}
async function removeSkus(env: Bindings, phone: string, skus: string[]): Promise<boolean> {
  const db = adminDb(env); if (!db || !skus.length) return true
  const r = await rest(db, 'DELETE', `wishlists?phone=eq.${phone}&sku=in.(${skus.map(encodeURIComponent).join(',')})`, undefined, 'return=minimal')
  return r.ok
}

export function mountAuth(api: App) {
  api.get('/auth/status', (c) => c.json({ otp: otpConfigured(c.env) }))

  api.post('/auth/otp/send', async (c) => {
    if (!otpConfigured(c.env)) return c.json({ ok: false, reason: 'not_configured', message: 'Sign-in is not available right now. Your wishlist is still saved on this device.' }, 503)
    if (!sameSite(c)) return c.json({ ok: false, reason: 'bad_request' }, 400)
    const body: any = await c.req.json().catch(() => ({}))
    const mobile = cleanMobile(body?.phone)
    if (!mobile) return c.json({ ok: false, message: 'Enter a valid 10-digit mobile number' }, 400)
    if (limited('send-ip:' + ipOf(c), 8, 15 * 60_000) || limited('send-ph:' + mobile, 4, 15 * 60_000)) return c.json({ ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' }, 429)
    try { return c.json({ ok: true, verificationId: await mcSend(c.env, mobile) }) } catch { return c.json({ ok: false, message: 'Could not send the code. Please try again.' }, 502) }
  })

  api.post('/auth/otp/verify', async (c) => {
    if (!otpConfigured(c.env)) return c.json({ ok: false, reason: 'not_configured' }, 503)
    if (!sameSite(c)) return c.json({ ok: false, reason: 'bad_request' }, 400)
    const body: any = await c.req.json().catch(() => ({}))
    const mobile = cleanMobile(body?.phone), vid = String(body?.verificationId ?? ''), code = String(body?.code ?? '')
    if (!mobile || !vid || vid.length > 200 || !/^\d{4,8}$/.test(code)) return c.json({ ok: false, message: 'Enter the code you received' }, 400)
    if (limited('ver-ph:' + mobile, 8, 15 * 60_000) || limited('ver-ip:' + ipOf(c), 20, 15 * 60_000)) return c.json({ ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' }, 429)
    let good = false; try { good = await mcVerify(c.env, vid, code) } catch { return c.json({ ok: false, message: 'Could not verify the code. Please try again.' }, 502) }
    if (!good) return c.json({ ok: false, message: 'That code is not right or has expired' }, 400)
    const token = await signSession(c.env, mobile); if (!token) return c.json({ ok: false, reason: 'not_configured' }, 503)
    /* merge what the shopper saved as a guest into the account list, then return the union */
    const guest = cleanSkus(body?.guest)
    const stored = await listSkus(c.env, mobile)
    if (stored === null) return c.json({ ok: false, message: 'Signed in, but the wishlist is unavailable right now. Please try again.' }, 503)
    await addSkus(c.env, mobile, guest.filter((s) => !stored.includes(s)))
    const skus = [...guest.filter((s) => !stored.includes(s)), ...stored].slice(0, MAX_SKUS)
    setCookie(c, COOKIE, token, { httpOnly: true, secure: new URL(c.req.url).protocol === 'https:', sameSite: 'Lax', path: '/', maxAge: TTL_S })
    return c.json({ ok: true, phone: mask(mobile), skus })
  })

  api.get('/auth/me', async (c) => {
    const p = await readSession(c.env, getCookie(c, COOKIE))
    return c.json(p ? { loggedIn: true, phone: mask(p) } : { loggedIn: false })
  })

  api.post('/auth/logout', (c) => { deleteCookie(c, COOKIE, { path: '/' }); return c.json({ ok: true }) })

  api.get('/wishlist', async (c) => {
    const p = await readSession(c.env, getCookie(c, COOKIE)); if (!p) return c.json({ ok: false, reason: 'login_required' }, 401)
    const skus = await listSkus(c.env, p); if (!skus) return c.json({ ok: false, reason: 'unavailable' }, 503)
    return c.json({ ok: true, skus })
  })

  api.post('/wishlist', async (c) => {
    if (!sameSite(c)) return c.json({ ok: false, reason: 'bad_request' }, 400)
    const p = await readSession(c.env, getCookie(c, COOKIE)); if (!p) return c.json({ ok: false, reason: 'login_required' }, 401)
    if (limited('wl:' + p, 120, 60_000)) return c.json({ ok: false, reason: 'rate_limited' }, 429)
    const body: any = await c.req.json().catch(() => ({}))
    const add = cleanSkus(body?.add), remove = cleanSkus(body?.remove)
    const ok = (await addSkus(c.env, p, add)) && (await removeSkus(c.env, p, remove))
    if (!ok) return c.json({ ok: false, reason: 'unavailable' }, 503)
    const skus = await listSkus(c.env, p); return skus ? c.json({ ok: true, skus }) : c.json({ ok: false, reason: 'unavailable' }, 503)
  })
}
