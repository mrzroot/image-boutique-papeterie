import { CATEGORIES } from "../data/catalog";
import { formatPrice } from "../utils/pricing";
import ProductCard from "./ProductCard";

export function SectionHead({ title, subtitle, action = null }) {
  return (
    <div className="section-head">
      <div className="min-w-0">
        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink-main)]">{title}</h2>
        {subtitle && <p className="mt-2 max-w-xl text-sm text-[var(--ink-sub)]">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

const illustrations = {
  notebooks: "M10 6h24q4 0 4 4v31H12q-4 0-4-4V10q0-4 2-4Zm-1 32q0-3 4-3h25M15 6v29M29 35v10l-3-3-3 3V35M21 14h11m-11 5h8",
  papers: "m5 15 29-9 9 29-29 9zM9 13l3-8 26 8M14 24q7-14 15-2t-5 12q-9-3-4-10t7 2q1 5-3 3M32 9l8 27",
  pens: "M6 42 30 18m-24 24 4-19 14-10 11 11-10 14zM24 13l5-5 11 11-5 5M32 11l6-7 7 7-7 6M21 27a2 2 0 1 0 0 .1",
  stickers: "M6 23a16 16 0 1 0 32 0 16 16 0 1 0-32 0M15 23a7 7 0 1 0 14 0 7 7 0 1 0-14 0M22 39h22l-3-4 3-5h-8M11 17l2-2m9-5v2m10 4-2 1M10 28l2-1m12 7v2",
  packaging: "M7 21v20h34V21M4 14h40v7H4zM21 14v27m6-27v27M24 14C8 15 9 3 15 5q6 0 9 9c16 1 15-11 9-9q-6 0-9 9Z",
  printmaking: "M9 6h30v14H9zM13 6v14M5 13H3v13h18v5h6v-5h17V13h-2M21 31l-1 10q4 6 8 0l-1-10"
};

export function CategoryIndex({ t, onSelectCategory }) {
  return (
    <nav id="categories" aria-label={t.categoriesTitle}>
      {CATEGORIES.filter(cat => cat.id !== "all").map((cat, i) => (
        <a key={cat.id} style={{ "--n": i }} href="#/shop" onClick={() => onSelectCategory(cat.id)}>
          <img src={cat.image} alt="" loading="lazy" width="400" height="400" />
          <span>
          <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            <path d={illustrations[cat.id]} />
          </svg>
          {t.categoryNames[cat.id]}
          </span>
        </a>
      ))}
    </nav>
  );
}

/** A titled row of product cards (bestsellers, new arrivals, related). */
export function ProductRail({ id, title, subtitle, products, cardProps, columns = 4, tone = "page" }) {
  if (!products.length) return null;
  return (
    <section id={id} className={tone === "surface" ? "border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]" : ""}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHead title={title} subtitle={subtitle} />
        <div className={`mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 ${columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} showSubtitle={false} {...cardProps} isWished={cardProps.wishlist.includes(p.id)} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** CMS-driven studio gallery as an asymmetric mosaic (one lead image + supporting tiles). */
export function GalleryMosaic({ t, lang, tiles, products, onQuickView }) {
  const items = tiles
    .map((tile) => ({ tile, product: products.find((p) => p.id === tile.productId) }))
    .filter((x) => x.tile.image)
    .slice(0, 5);
  if (!items.length) return null;
  return (
    <section id="gallery" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHead title={t.socialSection.title} subtitle={t.socialSection.hint} />
      <div className="gallery-mosaic mt-8">
        {items.map(({ tile, product }, i) => {
          const label = product ? (product[lang] || product.fa).title : t.socialSection.title;
          return (
            <button
              key={tile.id || i}
              type="button"
              disabled={!product}
              onClick={() => product && onQuickView(product, 0)}
              className="gallery-mosaic__tile group"
              aria-label={label}
            >
              <img src={tile.image} alt="" loading="lazy" decoding="async" width="600" height="600" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]" />
              {product && <span className="gallery-mosaic__caption">{label}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** Trust & service promises — only facts the shop already states (CMS value strip, shipping threshold, contact). */
export function TrustSection({ t, lang, values, shipping, contact }) {
  return (
    <section id="trust" className="border-t border-[var(--border-subtle)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHead title={t.trust.title} />
        <div className="trust-grid mt-8">
          {values.map((v, i) => {
            return (
              <div key={i} className="trust-item">
                <h3 className="text-[15px] font-semibold text-[var(--ink-main)]">{v.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--ink-sub)]">{v.desc}</p>
              </div>
            );
          })}
          {shipping?.freeThreshold > 0 && (
            <div className="trust-item">
              <h3 className="text-[15px] font-semibold text-[var(--ink-main)]">{t.trust.shippingTitle}</h3>
              <p className="tabular-nums mt-1 text-sm leading-relaxed text-[var(--ink-sub)]">
                {t.trust.shipping} {formatPrice(shipping.freeThreshold, lang)}
              </p>
            </div>
          )}
          {contact?.phone && (
            <div className="trust-item">
              <h3 className="text-[15px] font-semibold text-[var(--ink-main)]">{t.trust.contactTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-sub)]">
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} dir="ltr" className="tabular-nums underline-offset-4 hover:underline">
                  {contact.phone}
                </a>
                <br />
                {lang === "fa" ? contact.hoursFa : contact.hoursEn}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
