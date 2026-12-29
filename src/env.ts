/**
 * Per-deployment runtime configuration (Cloudflare Pages vars).
 *
 * Fail-safe SEO rule: a page is only indexable when APP_ENV === "production"
 * AND the request host is the canonical production host (or its www/apex twin).
 * Anything else (pages.dev previews, staging, unknown hosts, missing vars) is
 * noindex,nofollow and excluded from feeds.
 */
export type Bindings = {
  APP_ENV?: string
  SITE_ORIGIN?: string
  BACKEND_ORIGIN?: string
  LEGACY_ORIGIN?: string
  SUPABASE_URL?: string
  SUPABASE_ANON_KEY?: string
  SOCIAL_PROOF_LIVE?: string
  GA4_ID?: string
  META_PIXEL_ID?: string
  CLARITY_ID?: string
  ANALYTICS_FORCE?: string
  /** Meta Conversions API (secret: set with `wrangler pages secret put`, never in the repo) */
  META_CAPI_TOKEN?: string
  /** optional: Events Manager > Test events code; while set, CAPI events are tagged as test traffic */
  META_TEST_EVENT_CODE?: string
  /** set to 1 if Shiprocket Fastrr already fires Meta InitiateCheckout/Purchase itself (avoids double counting) */
  META_FASTRR_EVENTS?: string
  META_FASTRR_PURCHASE?: string
  META_GRAPH_BASE?: string
  /** Shiprocket Checkout (Fastrr). Secrets. Both the short and the long names are accepted. */
  SHIPROCKET_API_KEY?: string
  SHIPROCKET_API_SECRET?: string
  SHIPROCKET_CHECKOUT_API_KEY?: string
  SHIPROCKET_CHECKOUT_API_SECRET?: string
  SHIPROCKET_CHECKOUT_API_BASE?: string
  SHIPROCKET_CHECKOUT_ENABLED?: string
  SHIPROCKET_WEBHOOK_TOKEN?: string
  /** Supabase service-role / secret key (sb_secret_... or legacy JWT). Server only. Order writes. */
  SUPABASE_SERVICE_ROLE_KEY?: string
  /** iCarry courier (secrets: ICARRY_USERNAME / ICARRY_KEY). Booking runs inside ctx.waitUntil after a new order. */
  ICARRY_USERNAME?: string
  ICARRY_KEY?: string
  ICARRY_API_BASE?: string
  ICARRY_PICKUP_ADDRESS_ID?: string
  ICARRY_ORIGIN_PINCODE?: string
  ICARRY_BOOK_ON_CREATE?: string
  ICARRY_SELECT_CHEAPEST?: string
  ICARRY_COURIER_PRIORITY?: string
  /** comma list of courier names auto-booking may use (default Bluedart,Xpressbees,Delhivery,Amazon; `*` = all) */
  ICARRY_ALLOWED_COURIERS?: string
  ICARRY_MAX_COURIER_ATTEMPTS?: string
  /** Meta WABA Cloud API (secrets: WHATSAPP_ACCESS_TOKEN). Same names as the Vercel admin. */
  MEDIA_BASE_URL?: string
  /** Phone OTP for wishlist sign-in (same provider as the admin/prod login: MessageCentral). Secrets. */
  MESSAGE_CENTRAL_KEY?: string
  MESSAGE_CENTRAL_CUSTOMER_ID?: string
  /** LOCAL TESTING ONLY: localhost mock; ignored otherwise */
  MESSAGE_CENTRAL_BASE?: string
  WHATSAPP_ENABLED?: string
  WHATSAPP_PHONE_NUMBER_ID?: string
  WHATSAPP_ACCESS_TOKEN?: string
  WHATSAPP_TEMPLATE_ORDER_PLACED?: string
  WHATSAPP_TEMPLATE_LANGUAGE?: string
  /** 'awb' (template button base = icarry track-shipment?awb=) or 'storefront' (base = /track-order?id=) */
  WHATSAPP_TRACK_BUTTON_MODE?: string
  WHATSAPP_SEND_ORDER_PLACED?: string
  WHATSAPP_TEST_ALLOWLIST?: string
  /** staging safety valves: without these, preview/staging never books a courier or sends a real WhatsApp */
  STAGING_ALLOW_FULFILMENT?: string
  STAGING_ALLOW_MARKETING_EVENTS?: string
  /** iCarry status webhook: iCarry sends your API key as `token`; we compare it to ICARRY_KEY. */
  WHATSAPP_GRAPH_BASE?: string /* LOCAL TESTING ONLY: localhost mock; ignored otherwise */
}

/** Dashboard-friendly boolean: 1 / true / yes / on (any case). */
export const truthy = (v: unknown) => /^(1|true|yes|on)$/i.test(String(v ?? '').trim())
export const falsy = (v: unknown) => /^(0|false|no|off|disabled)$/i.test(String(v ?? '').trim())

export type RuntimeCfg = {
  env: 'production' | 'staging'
  siteOrigin: string
  backendOrigin: string
  legacyOrigin: string
  host: string
  path: string
  indexable: boolean
  analytics: { ga4: string; meta: string; clarity: string; capi: boolean; fastrr: boolean; fastrrPurchase: boolean } | null
}

const DEFAULT_SITE = 'https://www.vyraherbals.com'
const DEFAULT_BACKEND = 'https://admin.vyraherbals.com'
const DEFAULT_SHIPROCKET_BASE = 'https://checkout-api.shiprocket.com'

/**
 * Built-in defaults for the four non-secret names that used to live in wrangler.jsonc `vars`.
 * They are NOT in wrangler.jsonc any more, because a `vars` block locks the Cloudflare Pages Variables dashboard.
 * Anything set in the dashboard (or Admin > Settings for the whitelisted names) wins; an empty value counts as unset.
 *  - APP_ENV: production. Safe because indexing additionally needs the real www/apex host (pages.dev stays noindex), and
 *    Preview deployments carry no secrets, so nothing live can happen there. Set APP_ENV=staging on a Preview environment
 *    that is given real keys.
 */

// export const ENV_DEFAULTS = {
//   APP_ENV: 'production',
//   SITE_ORIGIN: DEFAULT_SITE,
//   BACKEND_ORIGIN: DEFAULT_BACKEND,
//   SHIPROCKET_CHECKOUT_API_BASE: DEFAULT_SHIPROCKET_BASE,
//   /* Non-secret fulfilment defaults (the values production used so far). Without them a dashboard that only holds the secrets
//    * would silently skip courier booking / WhatsApp. Anything set in the dashboard still wins. */
//   SHIPROCKET_CHECKOUT_ENABLED: 'true',
//   ICARRY_PICKUP_ADDRESS_ID: '1',
//   ICARRY_ORIGIN_PINCODE: '504231',
//   ICARRY_BOOK_ON_CREATE: 'true',
//   ICARRY_SELECT_CHEAPEST: 'true',
//   WHATSAPP_TEMPLATE_ORDER_PLACED: 'order_placed',
//   WHATSAPP_TEMPLATE_LANGUAGE: 'en',
//   META_FASTRR_EVENTS: '1',
//   META_FASTRR_PURCHASE: '1',
// } as const


/** Returns a copy of the bindings with the defaults filled in where the dashboard left a name unset/empty. */
export function withDefaults(b: Bindings | undefined): Bindings {
  const out: Record<string, unknown> = { ...(b || {}) }
  for (const [k, v] of Object.entries(ENV_DEFAULTS)) if (!String(out[k] ?? '').trim()) out[k] = v
  /* WhatsApp: when the secrets are there and nobody switched it off explicitly, it is on. */
  if (!String(out.WHATSAPP_ENABLED ?? '').trim() && String(out.WHATSAPP_PHONE_NUMBER_ID ?? '').trim() && String(out.WHATSAPP_ACCESS_TOKEN ?? '').trim()) out.WHATSAPP_ENABLED = 'true'
  return out as Bindings
}

const idOf = (v: string | undefined, re: RegExp) => ((v || '').trim().match(re) ? (v || '').trim() : '')
const clean = (v: string | undefined, d: string) => (v || d).trim().replace(/\/+$/, '')
const twin = (h: string) => (h.startsWith('www.') ? h.slice(4) : 'www.' + h)

let cur: RuntimeCfg = build(undefined, new URL(DEFAULT_SITE + '/'))

function build(b: Bindings | undefined, url: URL): RuntimeCfg {
  const siteOrigin = clean(b?.SITE_ORIGIN, DEFAULT_SITE)
  const siteHost = new URL(siteOrigin).host
  const env = (b?.APP_ENV || '').trim().toLowerCase() === 'production' ? 'production' : 'staging'
  const host = url.host
  const hostOk = host === siteHost || host === twin(siteHost)
  return {
    env,
    siteOrigin,
    backendOrigin: clean(b?.BACKEND_ORIGIN, DEFAULT_BACKEND),
    legacyOrigin: clean(b?.LEGACY_ORIGIN, ''),
    host,
    path: url.pathname,
    indexable: env === 'production' && hostOk,
    // Vendors load only on the real production host (or when explicitly forced), so staging never pollutes real data.
    analytics:
      (env === 'production' && hostOk) || truthy(b?.ANALYTICS_FORCE)
        ? { ga4: idOf(b?.GA4_ID, /^G-[A-Z0-9]{4,}$/), meta: idOf(b?.META_PIXEL_ID, /^\d{6,20}$/), clarity: idOf(b?.CLARITY_ID, /^[a-z0-9]{6,16}$/i), capi: !!(b?.META_CAPI_TOKEN && idOf(b?.META_PIXEL_ID, /^\d{6,20}$/)), fastrr: !falsy(b?.META_FASTRR_EVENTS), fastrrPurchase: truthy(b?.META_FASTRR_PURCHASE) }
        : null,
  }
}

/** Called by middleware before each render (rendering is synchronous, so a module-level value is safe). */
export function setRuntime(b: Bindings | undefined, url: URL): RuntimeCfg {
  cur = build(b, url)
  return cur
}
export const runtime = (): RuntimeCfg => cur
