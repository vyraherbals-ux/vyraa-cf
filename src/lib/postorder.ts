/**
 * Everything that happens AFTER a new order row is saved, in ONE Worker invocation (ctx.waitUntil), never blocking the shopper:
 *   1. stock + audit RPCs                         (apply_order_stock, log_order_event)
 *   2. iCarry shipment booking                    (lock RPC -> book -> update the order row)   } start immediately, in parallel with 1 + CAPI,
 *   3. instant WhatsApp order confirmation        (AFTER 2, so it carries the real AWB)         } so the slow calls finish inside the 30 s window
 *   (stock/coupon/Meta CAPI Purchase run in parallel with 2+3)
 * The order is saved first with delivery_status 'Pending Sync'. It only changes when iCarry answers:
 *   Booked | Unassigned          booked / saved to iCarry (tracking_id, shipment_id, awb_code, courier_name, label_url set)
 *   Staging: shipment skipped    preview/staging without STAGING_ALLOW_FULFILMENT
 *   Sync Failed: <reason> (check iCarry)   timeout: iCarry may have created it, so nothing re-books automatically
 *   (unchanged 'Pending Sync')   any other failure -> the Vercel safety-net cron retries it
 * Every step is idempotent across runtimes (shipment_id guard + DB lock + message_queue dedupe_key), so the Vercel retry
 * sweep, a webhook retry or the redirect finalize can never double-book or double-message.
 */
import type { Bindings } from '../env'
import { bookShipment, icarryConfigured, liveFulfilmentAllowed } from './icarry'
import { sendOrderPlaced } from './waba'
import { patch, rest, select, type Db } from './supa'

type Row = Record<string, any>
const rpc = (db: Db, fn: string, args: Record<string, unknown>) => rest(db, 'POST', 'rpc/' + fn, args)
const logEvent = (db: Db, id: number, type: string, payload: Row = {}, source = 'edge') =>
  rpc(db, 'log_order_event', { p_order_id: Number(id), p_type: type, p_from: null, p_to: null, p_source: source, p_payload: payload }).catch(() => null)

export async function bookAndRecord(env: Bindings | undefined, db: Db, order: Row): Promise<string> {
  if (order.shipment_id) return 'skipped:already_synced'
  if (!icarryConfigured(env)) return 'skipped:icarry_not_configured'
  const live = await select<Row>(db, 'orders', `select=shipment_id&id=eq.${order.id}&limit=1`)
  if (live.data?.[0]?.shipment_id) return 'skipped:already_synced'
  if (!liveFulfilmentAllowed(env)) {
    await patch(db, 'orders', `id=eq.${order.id}`, { delivery_status: 'Staging: shipment skipped' })
    await logEvent(db, order.id, 'shipment_skipped_staging', {}, 'fulfilment')
    return 'skipped:staging'
  }
  const lock = await rpc(db, 'claim_shipment_booking', { p_order_id: Number(order.id), p_ttl_seconds: 90 })
  if (lock.ok && lock.data !== true) return 'skipped:locked' /* migration missing (lock.ok false) fails OPEN, like the admin */
  try {
    const r = await bookShipment(env, order)
    if (r.success) {
      await patch(db, 'orders', `id=eq.${order.id}`, { tracking_id: r.trackingId, shipment_id: r.shipment_id || null, awb_code: r.awb_code || null, courier_name: r.courier_name || null, label_url: r.label_url || null, delivery_status: r.delivery_status || 'Unassigned' })
      await logEvent(db, order.id, 'shipment_created', { shipment_id: r.shipment_id, awb: r.awb_code || null, courier: r.courier_name || null, assign_error: r.assign_error || null }, 'fulfilment')
      return 'booked:' + r.delivery_status
    }
    await logEvent(db, order.id, 'shipment_failed', { message: r.message, timedOut: !!r.timedOut }, 'fulfilment')
    if (r.timedOut) await patch(db, 'orders', `id=eq.${order.id}`, { delivery_status: `Sync Failed: ${r.message} (check iCarry before retrying)`.slice(0, 200) })
    return 'failed:' + r.message
  } finally { await rpc(db, 'release_shipment_booking', { p_order_id: Number(order.id) }).catch(() => null) }
}

type Step = (k: string, f: () => Promise<unknown>) => Promise<void>

/** Courier booking, then the WhatsApp confirmation (which needs the real AWB: never "?awb=Pending"). */
async function fulfil(env: Bindings | undefined, db: Db, order: Row, step: Step) {
  await step('icarry', () => bookAndRecord(env, db, order))
  let fresh = order
  try { const r = await select<Row>(db, 'orders', `select=awb_code,tracking_id,shipment_id,delivery_status&id=eq.${order.id}&limit=1`); if (r.data?.[0]) fresh = { ...order, ...r.data[0] } } catch { /* keep the in-memory order */ }
  await step('whatsapp', () => sendOrderPlaced(env, db, fresh))
}

/**
 * Catch-up for orders the instant pipeline could not finish (deploy with the wrong APP_ENV, iCarry down, a cut-off invocation).
 * Runs lazily, in its OWN invocation (finalize of an already-saved order, /api/orders/info, iCarry webhook), at most once per 2 min per isolate:
 *   - paid orders of the last 48 h (older than 3 min, so the live pipeline is never raced) with no iCarry shipment and a delivery_status of
 *     'Pending Sync' / 'Staging: shipment skipped' -> book (1 per run, the DB lock + shipment_id guard make double booking impossible)
 *   - orders that now have an AWB but no WhatsApp confirmation yet -> send it (message_queue dedupe_key makes it exactly-once)
 * 'Sync Failed' (timeout, maybe booked) is never retried automatically.
 */
let lastSweep = 0
const sweepTries = new Map<number, number>() /* per isolate: a permanently failing order (bad pincode...) is retried at most 3 times, then left for the admin */
export async function sweepPending(env: Bindings | undefined, db: Db): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  if (Date.now() - lastSweep < 120_000) return out
  lastSweep = Date.now()
  if (!icarryConfigured(env) || !liveFulfilmentAllowed(env)) return out
  try {
    const since = encodeURIComponent(new Date(Date.now() - 48 * 3600_000).toISOString()), settled = Date.now() - 3 * 60_000
    const r = await select<Row>(db, 'orders', `select=*&created_at=gte.${since}&status=in.(placed,confirmed)&order=created_at.asc&limit=60`)
    const rows = (r.data || []).filter((o) => String(o.txn_id || '').startsWith('SR-') && new Date(o.created_at).getTime() < settled && !/^test/i.test(String(o.coupon_code || '')))  /* never auto-book test-coupon orders */
    const stuck = rows.find((o) => !o.shipment_id && /^(|pending sync|staging: shipment skipped)$/i.test(String(o.delivery_status || '').trim()))
    if (stuck && (sweepTries.get(stuck.id) || 0) >= 3) out['skip:' + stuck.id] = 'retry_limit'
    else if (stuck) { sweepTries.set(stuck.id, (sweepTries.get(stuck.id) || 0) + 1); out['book:' + stuck.id] = await bookAndRecord(env, db, stuck); const f = await select<Row>(db, 'orders', `select=*&id=eq.${stuck.id}&limit=1`); if (f.data?.[0]) out['wa:' + stuck.id] = await sendOrderPlaced(env, db, f.data[0]) }
    for (const o of rows.filter((x) => x.awb_code && x.id !== stuck?.id).slice(0, 5)) { const w = await sendOrderPlaced(env, db, o); if (!/^skipped:already_queued/.test(w)) out['wa:' + o.id] = w }
    if (Object.keys(out).length) console.log('[sweep]', JSON.stringify(out))
  } catch (e) { console.warn('[sweep]', (e as Error).message) }
  return out
}

/** Runs the whole post-order pipeline. Never throws. Returns per-step outcomes (used by tests + logs). */
export async function postOrder(env: Bindings | undefined, db: Db, order: Row, extra: { coupon?: () => Promise<void>; capi?: () => Promise<void> } = {}): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  const step: Step = async (k: string, f: () => Promise<unknown>) => { try { const v = await f(); out[k] = typeof v === 'string' ? v : 'ok' } catch (e) { out[k] = 'error:' + (e as Error).message; console.warn(`[postorder] ${k}:`, (e as Error).message) } }
  const prep = (async () => {
    await step('stock', async () => { await logEvent(db, order.id, 'payment_verified', { source: 'shiprocket', txn: order.txn_id }, 'shiprocket'); const r = await rpc(db, 'apply_order_stock', { p_order_id: Number(order.id) }); return r.ok ? 'ok' : 'rpc_unavailable:' + r.error })
    if (extra.coupon) await step('coupon', extra.coupon)
    await step('capi', async () => { await extra.capi?.() })
  })()
  const ship = fulfil(env, db, order, step)
  await Promise.all([prep, ship])
  console.log('[postorder]', order.order_id, JSON.stringify(out))
  return out
}
