import { runtime } from '../env'
import {
  Layout, Icon, BrandIcon, Marquee, ProductCard, SectionHead, countIn,
} from '../components'
import {
  categories, concerns, bestSellers, families, ratingTotals, beforeAfter, stories, testimonials, site, productBySlug, inr, off, reviews,
} from '../lib/catalog'

const EMOJI: Record<string, string> = { 'hair-fall': '\u{1F33F}', 'hair-growth': '\u2728', dandruff: '\u2744\uFE0F', 'dry-damage': '\u{1F4A7}' }

const JOURNAL = [
  { img: '/static/img/blog/hair-oiling-how-when-how-often-640.webp', tag: 'Ritual', min: 3, t: 'Hair oiling: how, when and how often', d: 'The right amount, the right time, and how often your scalp type needs it.', alt: 'Warm herbal hair oil being applied to the scalp with fingertips', u: '/blogs/hair-oiling-how-when-how-often' },
  { img: '/static/img/blog/rosemary-leaves-for-hair-growth-a-powerful-herb-for-scalp-ha-640.webp', tag: 'Herbs', min: 2, t: 'Rosemary leaves for hair growth', d: 'Why this traditional herb is used for scalp circulation and stronger roots.', alt: 'Fresh rosemary leaves used in herbal hair oil and scalp rinses', u: '/blogs/rosemary-leaves-for-hair-growth-a-powerful-herb-for-scalp-hair-health' },
  { img: '/static/img/blog/scalp-massager-with-silicone-bristles-gentle-care-for-a-heal-640.webp', tag: 'Tools', min: 2, t: 'Scalp massager with silicone bristles', d: 'Gentle care for a healthier scalp, with oil and with shampoo.', alt: 'Silicone scalp massager used for gentle scalp massage during hair oiling', u: '/blogs/scalp-massager-with-silicone-bristles-gentle-care-for-a-healthier-scalp' },
]

export const Home = () => {
  const kit = productBySlug('vyra-healthy-hair-kit')!
  const oil = productBySlug('VYRA-OIL-100')!
  const kitFam = families.find((f) => f.id === 'healthy-hair-kit')
  const best = bestSellers().slice(0, 8)
  return (
    <Layout
      title="Herbal Hair Oil, Shampoo & Kits for Hair Fall | Vyra Herbals"
      desc="100% natural, handmade herbal hair oil, shampoo and kits for hair fall, growth and dandruff. Follow the 12-week routine. Free shipping across India."
      active="home"
      head={<><link rel="preload" as="image" type="image/avif" imagesrcset="/static/img/hero/hero-ba-1-360.avif 360w, /static/img/hero/hero-ba-1-520.avif 520w, /static/img/hero/hero-ba-1-760.avif 760w, /static/img/hero/hero-ba-1-1040.avif 1040w" imagesizes="(min-width: 880px) 280px, 46vw" fetchpriority="high" /><link rel="preload" as="image" type="image/avif" imagesrcset="/static/img/hero/hero-ba-2-360.avif 360w, /static/img/hero/hero-ba-2-520.avif 520w, /static/img/hero/hero-ba-2-760.avif 760w, /static/img/hero/hero-ba-2-1040.avif 1040w" imagesizes="(min-width: 880px) 280px, 46vw" fetchpriority="high" /><link rel="preload" as="image" type="image/avif" imagesrcset="/static/img/hero/kit-hero-480.avif 480w, /static/img/hero/kit-hero-720.avif 720w, /static/img/hero/kit-hero-900.avif 900w" imagesizes="(min-width: 880px) 440px, 92vw" fetchpriority="high" /></>}
      ld={[
        { '@context': 'https://schema.org', '@type': 'Organization', name: 'Vyra Herbals', url: runtime().siteOrigin + '/', logo: runtime().siteOrigin + '/static/img/brand/logo.webp', sameAs: [site.instagram, site.youtube].filter(Boolean),
          contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', telephone: site.phone, email: site.email, areaServed: 'IN', availableLanguage: ['en', 'hi', 'te'] },
          address: { '@type': 'PostalAddress', addressLocality: 'Mandamarri', addressRegion: 'Telangana', postalCode: '504231', addressCountry: 'IN' } },
        { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Vyra Herbals', url: runtime().siteOrigin + '/', inLanguage: 'en-IN', potentialAction: { '@type': 'SearchAction', target: runtime().siteOrigin + '/search?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
      ]}
    >
      {/* 2. Hero Section: Unified Interactive Before/After Proof & Combo Routine Console */}
      <section class="hero-unified wrap" aria-labelledby="hero-title">
        <div class="hero-unified__head">
          <h1 class="hero-unified__title" id="hero-title">
            A simple <em>3-step herbal routine</em> for hair fall
          </h1>
          <p class="hero-unified__sub">
            Herbal oil, sulphate-free shampoo and a weekly mask. Real customer photos below. <a href="/routine" class="hero-unified__link">See the 12-week routine</a>
          </p>
        </div>

        {/* The Unified Interactive Console */}
        <div class="proof-combo-unit" id="proof-combo-unit">
          {/* Top Banner inside Unit */}
          <div class="unit-header">
            <a class="unit-header__badge" href="/routine" aria-label="See the 12-week routine">
              <span class="pulse-dot"></span>
              <b>12-WEEK ROUTINE</b> <Icon n="arrow" />
            </a>
            <div class="unit-header__savings">
              Save <b>{off(kit)}%</b> on the Healthy Hair Kit
            </div>
          </div>

          <div class="unit-body">
            {/* Visual Half: Interactive Before/After Viewer */}
            <div class="unit-proof">
              <div class="unit-proof__images">
                <div class="proof-panel proof-panel--before" data-zoom="/static/img/hero/hero-ba-1-1040.webp" role="button" tabindex="0" aria-label="View the first transformation photo full size">
                  <span class="ba-label ba-label--before">Before</span>
                  <picture>
                    <source type="image/avif" srcset="/static/img/hero/hero-ba-1-360.avif 360w, /static/img/hero/hero-ba-1-520.avif 520w, /static/img/hero/hero-ba-1-760.avif 760w, /static/img/hero/hero-ba-1-1040.avif 1040w" sizes="(min-width: 880px) 280px, 46vw" />
                    <img src="/static/img/hero/hero-ba-1-520.webp" srcset="/static/img/hero/hero-ba-1-360.webp 360w, /static/img/hero/hero-ba-1-520.webp 520w, /static/img/hero/hero-ba-1-760.webp 760w, /static/img/hero/hero-ba-1-1040.webp 1040w" sizes="(min-width: 880px) 280px, 46vw" alt="Customer before and after: hair fall and thinning improved with the Vyra routine" width="520" height="520" decoding="async" fetchpriority="high" />
                  </picture>
                </div>
                <div class="proof-panel proof-panel--after" data-zoom="/static/img/hero/hero-ba-2-1040.webp" role="button" tabindex="0" aria-label="View the second transformation photo full size">
                  <span class="ba-label ba-label--after">After</span>
                  <picture>
                    <source type="image/avif" srcset="/static/img/hero/hero-ba-2-360.avif 360w, /static/img/hero/hero-ba-2-520.avif 520w, /static/img/hero/hero-ba-2-760.avif 760w, /static/img/hero/hero-ba-2-1040.avif 1040w" sizes="(min-width: 880px) 280px, 46vw" />
                    <img src="/static/img/hero/hero-ba-2-520.webp" srcset="/static/img/hero/hero-ba-2-360.webp 360w, /static/img/hero/hero-ba-2-520.webp 520w, /static/img/hero/hero-ba-2-760.webp 760w, /static/img/hero/hero-ba-2-1040.webp 1040w" sizes="(min-width: 880px) 280px, 46vw" alt="Customer before and after: visible new growth and density with the Vyra routine" width="520" height="520" decoding="async" loading="eager" fetchpriority="high" />
                  </picture>
                </div>
              </div>
              <div class="unit-proof__caption">
                <span class="unit-proof__quote">★★★★★ "Less hair fall and healthier-looking hair with steady use"</span>
                <span class="unit-proof__hint"><span class="hint-t">Tap to zoom results</span><span class="hint-d">View full results</span> <Icon n="arrow" /></span>
              </div>
            </div>

            {/* Product & Action Half: Clean Product Buy Card */}
            <div class="unit-combo">
              <a class="kit-hero" href={`/product/${kit.slug}`} aria-label={`${kit.name}: view the kit`}>
                <picture>
                  <source type="image/avif" srcset="/static/img/hero/kit-hero-480.avif 480w, /static/img/hero/kit-hero-720.avif 720w, /static/img/hero/kit-hero-900.avif 900w" sizes="(min-width: 880px) 440px, 92vw" />
                  <img src="/static/img/hero/kit-hero-720.webp" srcset="/static/img/hero/kit-hero-480.webp 480w, /static/img/hero/kit-hero-720.webp 720w, /static/img/hero/kit-hero-900.webp 900w" sizes="(min-width: 880px) 440px, 92vw" alt="Vyra Healthy Hair Kit: herbal hair oil, shampoo and hair mask powder" width="720" height="540" decoding="async" loading="eager" />
                </picture>
                <span class="kit-hero__shade" aria-hidden="true"></span>
                <span class="kit-hero__text">
                  <span class="chip-sm">3-STEP KIT</span>
                  <span class="kit-hero__name">{kit.name}</span>
                  <span class="kit-hero__price"><b>{inr(kit.price)}</b>{kit.mrp && <s>{inr(kit.mrp)}</s>}<em>{off(kit)}% OFF</em></span>
                  {kitFam && kitFam.reviewCount > 0 && (<span class="kit-hero__rating" aria-label={`Rated ${kitFam.rating.toFixed(1)} out of 5 from ${kitFam.reviewCount} reviews`}>{'\u2605'} <b>{kitFam.rating.toFixed(1)}</b> ({kitFam.reviewCount} reviews)</span>)}
                </span>
              </a>
              <div class="unit-combo__meta">
                <p class="unit-combo__includes">Includes Hair Oil 100 ml + Shampoo 200 ml + Hair Mask 200 g</p>
                <p class="unit-combo__tax">Inclusive of all taxes. Free shipping across India.</p>
              </div>

              {/* Product Card Actions */}
              <div class="unit-combo__checkout">
                <div class="unit-combo__actions">
                  <button type="button" class="btn btn--block btn--combo-buy" data-buy-now={kit.slug} id="hero-cta">
                    Get the Kit &mdash; {inr(kit.price)}
                  </button>
                </div>
                <a class="unit-combo__quiz" href="/hair-quiz">Not sure? Take the 1-minute hair quiz <Icon n="arrow" /></a>
                <a class="unit-combo__alt" href="/product/VYRA-OIL-100">Try Hair Oil first &mdash; {inr(oil.price)} <Icon n="arrow" /></a>
                <div class="unit-combo__trust-badges">
                  <span><Icon n="truck" /> Free India Delivery</span>
                  <span><Icon n="leaf" /> 100% Herbal</span>
                  <span><Icon n="shield" /> Sulphate &amp; paraben free</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Category strip (below the hero) */}
      <section class="cats-mini cats-mini--below wrap" aria-label="Shop by category">
        <div class="cats-mini__rail">
          {categories.map((c) => (
            <a class="cat-item" href={`/category/${c.slug}`}>
              <div class="cat-item__avatar">
                <img src={c.image} alt={c.name} width="52" height="52" loading="eager" />
              </div>
              <span class="cat-item__title">{c.name}</span>
            </a>
          ))}
        </div>
      </section>

      {/* 2b. social proof strip (verified figures only) */}
      <section class="trustbar wrap" aria-label="Why customers trust Vyra">
        <ul>
          <li><Icon n="heart" /><span><b data-count="3000" data-suffix="+">3000+</b> happy customers</span></li>
          <li><Icon n="star" /><span><b data-count="90" data-suffix="%">90%</b> customer satisfaction</span></li>
          <li><Icon n="shield" /><span><b>Sulphate &amp; paraben</b> free</span></li>
          <li><Icon n="truck" /><span><b>Free shipping</b> across India</span></li>
        </ul>
      </section>

      {/* 3. flowing keyword marquee */}
      <Marquee />

      {/* 4. shop by concern 2x2 without emojis */}
      <section class="section concerns" aria-labelledby="concern-title">
        <div class="wrap">
          <SectionHead eyebrow="Targeted care" title="Shop by Concern" more={{ href: '/concerns', label: 'View all Concerns' }} />
          <div class="concerns__grid">
            {concerns.map((c) => (
              <a class="concern" href={`/concern/${c.slug}`}>
                <img src={c.image} alt={c.name} width="360" height="400" loading="lazy" />
                <span class="concern__foot">
                  <span class="concern__name-box">
                    <span class="concern__name">{c.name}</span>
                    <span class="concern__desc">{c.slug === 'hair-fall' ? 'Root strengthening' : c.slug === 'hair-growth' ? 'Follicle activation' : c.slug === 'dandruff' ? 'Scalp balance' : 'Deep nourishment'}</span>
                  </span>
                  <span class="concern__go"><Icon n="arrow" /></span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 5. best sellers */}
      <section class="section" aria-labelledby="best-title">
        <div class="wrap">
          <SectionHead id="best-title" eyebrow="Most loved" title="Best Sellers" more={{ href: '/best-sellers', label: 'View all' }} />
          <div class="rail-wrap" data-rail-wrap>
            <button type="button" class="rail-arrow rail-arrow--prev" data-rail-prev aria-label="Previous products"><Icon n="arrow" /></button>
            <div class="rail">{best.map((f, i) => (<ProductCard f={f} eager={i < 2} />))}</div>
            <button type="button" class="rail-arrow rail-arrow--next" data-rail-next aria-label="Next products"><Icon n="arrow" /></button>
          </div>
        </div>
      </section>

      {/* 6. customer transformation gallery (community proof) */}
      <section class="section ba" aria-labelledby="ba-title">
        <div class="wrap">
          <SectionHead id="ba-title" eyebrow="Real transformations" title="Customer Growth Gallery" sub="Photos shared by our community after about 12 weeks of consistent herbal ritual." more={{ href: '/testimonials', label: 'See more stories' }} />
          <div class="ba__rail" id="ba-rail">
            {beforeAfter.map((src, i) => (
              <figure class="ba__item" data-zoom={src}>
                <img src={src} alt={`Customer hair growth photo ${i + 1}: before and after about 12 weeks of herbal hair care`} width="340" height="340" loading="lazy" />
              </figure>
            ))}
          </div>
          <div class="dots" data-dots="ba-rail" aria-hidden="true" />
          <p class="ba__note"><Icon n="arrow" /> Slides automatically. Touch to pause, tap a photo to enlarge.</p>
        </div>
      </section>

      {/* 5b. all products */}
      <section class="section section--tight" aria-labelledby="all-title">
        <div class="wrap">
          <SectionHead id="all-title" eyebrow="The full range" title="All Products" more={{ href: '/shop', label: 'View all' }} />
          <div class="rail-wrap" data-rail-wrap>
            <button type="button" class="rail-arrow rail-arrow--prev" data-rail-prev aria-label="Previous products"><Icon n="arrow" /></button>
            <div class="rail">{families.map((f) => (<ProductCard f={f} />))}</div>
            <button type="button" class="rail-arrow rail-arrow--next" data-rail-next aria-label="Next products"><Icon n="arrow" /></button>
          </div>
          <div class="center-cta"><a class="btn btn--outline" href="/shop">Browse all {families.length} products</a></div>
        </div>
      </section>

      {/* 8. customer stories */}
      <section class="section stories" id="customerStoriesSection" aria-labelledby="stories-title">
        <div class="wrap">
          <SectionHead id="stories-title" eyebrow="In their words" title="Customer stories" sub="Short video stories from people who use Vyra every week." />
          <div class="story-rail">
            {stories.map((s, i) => (
              <button type="button" class="story" data-video={s.drive} data-youtube={(s as any).youtube || ''} aria-label={`Play customer story ${i + 1}`}>
                <img src={s.img} alt={`Vyra customer story ${i + 1}: video review thumbnail`} width="190" height="338" loading="lazy" />
                <span class="story__play"><Icon n="play" fill /></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 9. making video — hidden when makingVideo is empty */}
      {site.makingVideo && (
        <section class="section making" aria-labelledby="making-title">
          <div class="wrap making__grid">
            <div class="making__frame" id="making-frame">
              <img src={site.makingVideoPoster || '/static/img/p/mask-powder-2.webp'} alt="Hand-blending herbs in Telangana" width="640" height="400" loading="lazy" />
              <button type="button" class="making__play" data-play-making={site.makingVideo} aria-label="Play the making video"><Icon n="play" fill /></button>
            </div>
            <div>
              <div class="eyebrow">Behind the scenes</div>
              <h2 class="h2" style="margin:6px 0 18px">How Vyra is made</h2>
              <ol class="making__steps">
                <li><div><b>Sourcing herbs</b><span>Amla, bhringraj, rosemary, hibiscus and curry leaves, selected and dried.</span></div></li>
                <li><div><b>Slow infusion</b><span>Herbs are steeped into pure coconut oil, not rushed.</span></div></li>
                <li><div><b>Hand-blended batches</b><span>Small batches, mixed by hand in Telangana, India.</span></div></li>
                <li><div><b>Checked and packed</b><span>Quality-checked by hand, then shipped free.</span></div></li>
              </ol>
            </div>
          </div>
        </section>
      )}

      {/* 10. certifications, promises, founder, journey */}
      <section class="section" aria-labelledby="certs-title">
        <div class="wrap">
          <SectionHead eyebrow="Trust" title="Made with care" />
          <ol class="promises">
            <li class="promise"><span class="promise__n">01</span><h3>100% natural</h3><p>Traditional herbs and pure coconut oil. No sulphates or parabens.</p></li>
            <li class="promise"><span class="promise__n">02</span><h3>Handmade in small batches</h3><p>Every bottle is blended by hand in Telangana, India.</p></li>
            <li class="promise"><span class="promise__n">03</span><h3>Honest results</h3><p>Visible change takes steady use, around 12 weeks (90 days). We say so up front.</p></li>
            <li class="promise"><span class="promise__n">04</span><h3>Free shipping</h3><p>Delivered across India with trusted partners at no extra cost.</p></li>
          </ol>
        </div>
      </section>

      {/* 11. customer testimonials */}
      <section class="section" aria-labelledby="testi-title">
        <div class="wrap">
          <SectionHead eyebrow="Kind words" title="Customer testimonials" more={{ href: '/testimonials', label: 'Read all' }} />
          {site.testimonialShots.length > 0 && (
            <div class="tstack">
              {site.testimonialShots.map((s: string) => (<figure class="shot" data-zoom={s}><img src={s} alt="Customer testimonial screenshot" loading="lazy" /></figure>))}
            </div>
          )}
          <div class="tstack">
            {testimonials.slice(0, 10).map((t) => (
              <article class="tcard">
                <span class="rating"><Icon n="star" />{t.rating.toFixed(1)}</span>
                <p>{t.text}</p>
                <footer><span class="tcard__av">{t.name.charAt(0)}</span><span>{t.name}<small>Verified customer</small></span></footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section class="section founder" aria-labelledby="founder-title">
        <div class="wrap founder__grid">
          <div class="founder__photo"><img src="/static/img/brand/founder.webp" alt="Sahera Banu, founder of Vyra Herbals" width="420" height="460" loading="lazy" /></div>
          <div style="display:grid;gap:16px">
            <div class="eyebrow">Meet our founder</div>
            <blockquote class="founder__quote" style="margin:0">{'\u201C'}I decided to take matters into my own hands and started <em>experimenting with natural ingredients</em> at home.{'\u201D'}</blockquote>
            <p>Sahera Banu began by blending hair care in her own kitchen in Telangana and sharing it with friends. Those early bottles grew into Vyra Herbals, now trusted by more than 3000 happy customers.</p>
            <div class="founder__sig"><b>Sahera Banu</b><span>Founder, Vyra Herbals</span></div>
            <div class="eyebrow" style="margin-top:6px">Our journey</div>
            <ul class="journey">
              <li><b>The kitchen</b><span>First herbal blends made at home.</span></li>
              <li><b>Shared with friends</b><span>Word of mouth turns into repeat orders.</span></li>
              <li><b>Vyra Herbals</b><span>A small workshop in Telangana, India.</span></li>
              <li><b>Growing</b><span>Thousands of happy customers and repeat orders.</span></li>
              <li><b>Across India</b><span>Free shipping, plus Amazon, Flipkart and Meesho.</span></li>
            </ul>
          </div>
        </div>
      </section>

      {/* 11b. free companion app (features taken from the app's own documentation) */}
      <section class="section section--tight appcard-sec" aria-labelledby="app-title">
        <div class="wrap">
          <div class="appcard">
            <div class="appcard__text">
              <div class="eyebrow">Free app for everyone</div>
              <h2 class="h2" id="app-title">Stay on track for 12 weeks</h2>
              <p class="appcard__lead">Results come from steady use. The Vyra Hair Tracker app helps you stick with your routine and see your own progress.</p>
              <ul class="appcard__list">
                <li><Icon n="check" /><span><b>Your own weekly routine</b> built from a few quick questions about your hair and scalp</span></li>
                <li><Icon n="check" /><span><b>Gentle reminders</b> so oiling and wash days do not get missed</span></li>
                <li><Icon n="check" /><span><b>90-day calendar</b> that shows the days you followed your routine</span></li>
                <li><Icon n="check" /><span><b>Progress photos</b> from five angles, to compare your hair month by month</span></li>
                <li><Icon n="check" /><span><b>Daily streak</b> to keep you motivated</span></li>
              </ul>
              <p class="appcard__free">100% free. You do not need to buy anything, and it works with any hair care products or brand.</p>
              <a class="appcard__btn" href="https://play.google.com/store/apps/details?id=com.vyrahairtracker.track" target="_blank" rel="noopener" aria-label="Get the Vyra Hair Tracker app on Google Play">
                <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="#00d2ff" d="M3.6 2.4 13.4 12 3.6 21.6a1.6 1.6 0 0 1-.6-1.3V3.7c0-.5.2-1 .6-1.3Z"/><path fill="#ffd400" d="m17 8.4-3.6 3.6L17 15.600l3.700-2.100c1.100-.6 1.100-2.300 0-2.900L17 8.400Z"/><path fill="#ff3a44" d="m13.400 12 3.600 3.600-11.300 6.500c-.6.300-1.300.3-2.100-.5L13.400 12Z"/><path fill="#00f076" d="M13.400 12 3.600 2.400c.8-.8 1.500-.8 2.100-.5L17 8.400 13.400 12Z"/></svg>
                <span><small>GET IT ON</small><b>Google Play</b></span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 12. connect / marketplaces / journal / services */}
      <section class="section section--tight" aria-labelledby="connect-title">
        <div class="wrap">
          <SectionHead eyebrow="Stay in touch" title="Connect with Vyra" />
          <div class="connect">
            <a class="connect__card connect__card--ig" href={site.instagram} target="_blank" rel="noopener">
              <span class="connect__ico connect__ico--brand"><BrandIcon n="instagram" /></span>
              <span><b>Follow @vyraherbals</b><small>Join 3000+ happy souls on Instagram</small></span>
            </a>
            <a class="connect__card connect__card--wa" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener">
              <span class="connect__ico connect__ico--brand"><BrandIcon n="whatsapp" /></span>
              <span><b>Chat on WhatsApp</b><small>Questions about hair care? Ask us.</small></span>
            </a>
          </div>
          <div class="eyebrow" style="margin-top:26px">Also available on</div>
          <div class="market">
            <a href="https://www.amazon.in/stores/VyraHerbals/page/C2261B34-C6F6-4EF1-ABD0-8686E06686E8?lp_asin=B0DLPCD26N" target="_blank" rel="noopener"><img src="/static/img/market/amazon.webp" alt="Amazon" loading="lazy" /></a>
            <a href="https://dl.flipkart.com/s/2nTQvdNNNN" target="_blank" rel="noopener"><img src="/static/img/market/flipkart.webp" alt="Flipkart" loading="lazy" /></a>
            <a href="https://www.meesho.com/VyraHerbals?_ms=3.0.1" target="_blank" rel="noopener"><img src="/static/img/market/meesho.webp" alt="Meesho" loading="lazy" /></a>
          </div>
        </div>
      </section>

      <section class="section section--tight journal" aria-labelledby="journal-title">
        <div class="wrap">
          <SectionHead id="journal-title" eyebrow="Journal" title="Hair care, explained" more={{ href: '/blogs', label: 'All articles' }} />
          <div class="posts">
            {JOURNAL.map((p) => (
              <a class="post" href={p.u}>
                <span class="post__img"><img src={p.img} alt={p.alt} width="640" height="480" loading="lazy" decoding="async" /></span>
                <span class="post__body">
                  <small>{p.tag} {'\u00B7'} {p.min} min read</small>
                  <b>{p.t}</b>
                  <em>{p.d}</em>
                  <span class="post__more">Read article <Icon n="arrow" /></span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section class="section section--tight" aria-label="Our services">
        <div class="wrap services">
          <div class="service"><Icon n="truck" /><b>Door delivery</b><p>Free shipping across India.</p></div>
          <div class="service"><Icon n="tag" /><b>Affordable pricing</b><p>Directly from the maker.</p></div>
          <div class="service"><Icon n="headset" /><b>Quick support</b><p>Reach us on WhatsApp.</p></div>
          <div class="service"><Icon n="lock" /><b>Secure payments</b><p>100% secure payments via Shiprocket.</p></div>
        </div>
      </section>
      <a class="wa-fab" id="wa-fab" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hi Vyra Herbals, I have a question about hair care.')}`} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><BrandIcon n="whatsapp" /><span class="wa-fab__t">Chat with us</span></a>
    </Layout>
  )
}
