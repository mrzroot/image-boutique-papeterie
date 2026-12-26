import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  SlidersHorizontal,
  ShoppingBag,
  X,
} from "lucide-react";
import { CATEGORIES } from "../data/catalog";
import { formatPrice, formatNumber } from "../utils/pricing";
import ProductCard from "./ProductCard";
import { CategoryIndex, ProductRail, GalleryMosaic, AtelierIntro, TrustSection } from "./StorefrontSections";
import BoutiqueExtras from "./BoutiqueExtras";
import MaterialSampler from "./MaterialSampler";
import { printChoices } from "../data/printChoices";

export default function BoutiqueStorefront({
  t,
  lang,
  products = [],
  bundles = [],
  socialGallery = [],
  heroSlides = [],
  valueStrip = [],
  story = null,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  wishlist,
  wishlistOnly,
  onToggleWishlistOnly,
  onToggleWishlist,
  onAddToBag,
  onAddBundle,
  onAddGiftCard,
  onQuickView,
  onEnterServices,
  onOpenProduct,
  shipping,
  contact,
  page = "home",
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [sortBy, setSortBy] = useState("featured");
  const [activePinIdx, setActivePinIdx] = useState(0);
  const isRtl = lang === "fa";

  const slides = heroSlides.length
    ? heroSlides.map((s) => ({
        image: s.image,
        ...(s[lang] || s.fa || {}),
      }))
    : t.heroSlides;
  const safeSlideIdx = slideIdx < slides.length ? slideIdx : 0;
  const activeSlide = slides[safeSlideIdx] || slides[0];
  // the CTA opens the shop on the slide's category; CMS slides that predate the field match the default slide by image
  const slideCategory =
    activeSlide.category || t.heroSlides?.find((d) => d.image === activeSlide.image)?.category || "all";

  const ArrowForward = isRtl ? ArrowLeft : ArrowRight;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  const visibleProducts = products.filter((p) => p.visible !== false);
  const bestsellers = visibleProducts.filter((p) => p.badge === "bestseller");
  const favorites = (bestsellers.length >= 4 ? bestsellers : visibleProducts).slice(0, 4);

  const newArrivals = visibleProducts.filter((p) => p.badge === "new").slice(0, 4);
  const cardProps = { lang, t, wishlist, onToggleWishlist, onAddToBag, onQuickView, onOpenProduct };

  // pins whose product the owner hid are dropped, so a pin never shows a different product
  const pins = (t.lookbook?.pins || []).filter((pin) => visibleProducts.some((p) => p.id === pin.id));
  const activePin = pins[activePinIdx] || pins[0];
  const activePinProduct = visibleProducts.find((p) => p.id === activePin?.id);
  const pinLoc = activePinProduct ? activePinProduct[lang] || activePinProduct.fa : null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = visibleProducts.filter((p) => {
    if (selectedCategory !== "all" && p.category !== selectedCategory)
      return false;
    if (wishlistOnly && !wishlist.includes(p.id)) return false;
    if (!normalizedQuery) return true;
    const loc = p[lang] || p.fa || {};
    return [loc.title, loc.subtitle, loc.description, p.sku].some((v) =>
      (v || "").toLowerCase().includes(normalizedQuery)
    );
  }).sort((a, b) => {
    if (sortBy === "priceAsc") return a.price - b.price;
    if (sortBy === "priceDesc") return b.price - a.price;
    if (sortBy === "newest")
      return (b.badge === "new" ? 1 : 0) - (a.badge === "new" ? 1 : 0);
    return 0;
  });

  const countByCategory = (catId) =>
    catId === "all"
      ? visibleProducts.length
      : visibleProducts.filter((p) => p.category === catId).length;

  const activeValueStrip = valueStrip.length
    ? valueStrip.map((v) => v[lang] || v.fa || v)
    : t.valueStrip;

  const activeStory = story?.[lang] || story?.fa || {
    title: t.storyTitle,
    body: t.storyBody,
  };

  if (page === "shop") {
    return (
      <main className="paper-grain animate-page-in">
      <section
        id="catalog"
        className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-main)]">
              {t.catalogTitle}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[var(--ink-sub)]">
              <span aria-live="polite">{formatNumber(filteredProducts.length, lang)} {isRtl ? "محصول" : "products"}</span>
              {normalizedQuery && (
                <button type="button" onClick={() => onSearchChange("")}
                  aria-label={isRtl ? "پاک کردن جستجو" : "Clear search"}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-soft)] px-4 py-2">
                  <span className="max-w-44 truncate">{searchQuery}</span><X size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleWishlistOnly}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                wishlistOnly
                  ? "border-[var(--accent-crimson)] bg-[var(--accent-crimson)] text-white"
                  : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-main)] hover:border-[var(--accent-gold)]"
              }`}
            >
              <Heart
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${wishlistOnly ? "fill-current" : ""}`}
              />
              <span>{t.wishlist}</span>
            </button>

            <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--ink-sub)]" aria-hidden="true" />
              <label htmlFor="catalog-sort" className="sr-only">
                {isRtl ? "مرتب‌سازی" : "Sort"}
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-medium text-[var(--ink-main)]"
              >
                <option value="featured" className="bg-[var(--bg-surface)] text-[var(--ink-main)]">{t.sortOptions.featured}</option>
                <option value="newest" className="bg-[var(--bg-surface)] text-[var(--ink-main)]">{t.sortOptions.newest}</option>
                <option value="priceAsc" className="bg-[var(--bg-surface)] text-[var(--ink-main)]">{t.sortOptions.priceAsc}</option>
                <option value="priceDesc" className="bg-[var(--bg-surface)] text-[var(--ink-main)]">{t.sortOptions.priceDesc}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid gap-8">
          {/* Collection filters */}
          <aside className="min-w-0">
            <div className="flex gap-3 overflow-x-auto pb-2 lg:flex-wrap lg:justify-center">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    aria-pressed={isSelected}
                    className={`flex shrink-0 items-center justify-between gap-3 border-b-2 px-1 py-3 text-sm transition md:border-b md:py-3.5 lg:text-[13px] ${
                      isSelected
                        ? "border-[var(--accent-pine)] font-semibold text-[var(--accent-pine)]"
                        : "border-[var(--border-subtle)] text-[var(--ink-body)] hover:text-[var(--accent-pine)]"
                    }`}
                  >
                    <span className="truncate">{t.categoryNames[cat.id]}</span>
                    <span
                      className={"tabular-nums text-xs text-[var(--ink-sub)]"}
                    >
                      {formatNumber(countByCategory(cat.id), lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center space-y-4">
                <p className="text-sm text-[var(--ink-sub)]">
                  {t.noProductsFound}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory("all");
                    onSearchChange?.("");
                    if (wishlistOnly) onToggleWishlistOnly();
                  }}
                  className="rounded-xl bg-[var(--accent-pine)] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  {t.clearFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} {...cardProps} isWished={wishlist.includes(product.id)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
      <MaterialSampler products={visibleProducts} lang={lang} onOpenProduct={onOpenProduct} />

      {/* 5. Interactive "Shop the Desk" Editorial Lookbook Band */}
      {t.lookbook && activePinProduct && (
        <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink-main)]">
                    {t.lookbook.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--ink-sub)]">
                    {t.lookbook.desc}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pins.map((pin, idx) => (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setActivePinIdx(idx)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        activePinIdx === idx
                          ? "bg-[var(--accent-deep)] text-white border border-[var(--accent-gold)]/45"
                          : "bg-[var(--bg-soft)] text-[var(--ink-sub)] border border-[var(--border-subtle)] hover:text-[var(--ink-main)]"
                      }`}
                    >
                      {formatNumber(idx + 1, lang)} · {pin.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="relative overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-soft)] md:col-span-7 lg:col-span-8">
                  <img
                    src="./images/hero-boutique.jpg"
                    alt={t.lookbook.title}
                    loading="lazy"
                    decoding="async"
                    width="900"
                    height="506"
                    className="aspect-video w-full object-cover"
                  />
                  <div className="absolute inset-0" dir="ltr">
                    {pins.map((pin, idx) => {
                      const selected = activePinIdx === idx;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => setActivePinIdx(idx)}
                          aria-label={pin.label}
                          aria-pressed={selected}
                          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                          className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center"
                        >
                          <span
                            className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-white font-latin-ui text-xs font-bold shadow-md transition-transform group-hover:scale-110 ${
                              selected
                                ? "bg-[var(--accent-crimson)] text-white scale-110"
                                : "bg-[#123126] text-[#F3E4BD]"
                            }`}
                          >
                            {formatNumber(idx + 1, lang)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Desk Item Card */}
                <div
                  key={activePinProduct.id}
                  className="animate-modal-in flex flex-col justify-between rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-5 sm:p-6 md:col-span-5 lg:col-span-4 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-sub)] font-latin-ui">
                      <span dir="ltr">{activePinProduct.sku}</span>
                      <span className="rounded-[2px] bg-[var(--accent-pine)]/15 px-2.5 py-0.5 text-[var(--accent-pine)]">
                        {t.categoryNames[activePinProduct.category]}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onQuickView(activePinProduct, 0)}
                      aria-label={pinLoc.title}
                      className="block w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                    >
                      <img
                        src={activePinProduct.image}
                        alt={pinLoc.title}
                        loading="lazy"
                        decoding="async"
                        width="400"
                        height="300"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </button>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[var(--ink-main)]">
                        {pinLoc.title}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--ink-sub)]">
                        {pinLoc.subtitle}
                      </p>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--ink-body)]">
                      {pinLoc.description}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums text-lg font-bold text-[var(--accent-pine)]">
                        {formatPrice(activePinProduct.price, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onQuickView(activePinProduct, 0)}
                        className="text-xs font-semibold text-[var(--ink-main)] underline underline-offset-4 hover:text-[var(--accent-gold)]"
                      >
                        {t.quickView}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToBag(activePinProduct, 0, 1)}
                      disabled={activePinProduct.inStock === false}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-deep)] border border-[var(--accent-gold)]/40 py-3 text-xs sm:text-sm font-semibold text-[#FAF6EE] transition hover:bg-[var(--accent-pine)]"
                    >
                      <ShoppingBag className="h-4 w-4 text-white" aria-hidden="true" />
                      <span>{t.addToBag}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      </main>
    );
  }

  return (
    <main className="paper-grain animate-page-in">
      <section className="studio-hero">
        <picture>
          <source media="(max-width: 680px)" srcSet="./images/atelier-phone.webp" />
          <img src="./images/atelier-wide.webp" alt="" fetchPriority="high" />
        </picture>
        <div className="studio-copy">
          <p className="studio-kicker" lang="en" dir="ltr">IMAGE BOUTIQUE</p>
          <h1>{isRtl ? "چاپ و صحافی" : "Print & bind"}</h1>
          <p className="studio-info">{isRtl ? "کتاب، جزوه و پایان‌نامه" : "Books, handouts and theses"}</p>
          <div className="studio-links">
            <button type="button" onClick={onEnterServices}>
              {isRtl ? "محاسبه هزینه چاپ" : "Get a quote"}<ArrowForward size={18} />
            </button>
            <a href="#/shop" onClick={() => onSelectCategory("all")}>
              {isRtl ? "فروشگاه" : "Shop"}
            </a>
          </div>
        </div>
      </section>

      <section className="studio-services mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <h2>{isRtl ? "خدمات چاپ" : "Print services"}</h2>
          <a href="#/services" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent-pine)]">
            {isRtl ? "همه خدمات" : "All services"}<ArrowForward size={18} />
          </a>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4">
          {printChoices.map(choice => (
            <a key={choice.id} href={`#/services/${choice.id}`} className="print-tile">
              <span className="flex items-center justify-between gap-1">
                {choice[lang]}<ArrowForward size={20} aria-hidden="true" />
              </span>
              <div style={{ backgroundImage: "url(./images/print-types.webp)", backgroundPosition: choice.position }} />
            </a>
          ))}
        </div>
      </section>

      {/* 2. Category index */}
      <CategoryIndex t={t} lang={lang} counts={countByCategory} onSelectCategory={onSelectCategory} />

      {/* 3. Bestsellers & new arrivals */}
      <ProductRail id="favorites" title={t.favoritesTitle} subtitle={t.favoritesSubtitle} products={favorites} cardProps={cardProps} />
      <ProductRail id="new-arrivals" tone="surface" title={t.newArrivals.title} subtitle={t.newArrivals.subtitle} products={newArrivals} cardProps={cardProps} columns={newArrivals.length === 3 ? 3 : 4} />

      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-8">
        <div className="print-cover">
          <div className="cover-copy">
            <div aria-live="polite">
              <p className="flex items-center gap-3 text-sm font-bold text-[#ffda80]">
                <span className="h-px w-9 bg-current" />{activeSlide.eyebrow}
              </p>
              <h2>{activeSlide.title}</h2>
              <p className="max-w-md text-sm leading-8 text-[#dfede8] lg:text-base">{activeSlide.desc}</p>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#/shop" onClick={() => onSelectCategory(slideCategory)}
                className="inline-flex items-center gap-2 rounded-full border border-white/50 px-4 py-3 text-sm font-semibold hover:bg-white/10">
                {activeSlide.ctaPrimary}<ArrowForward size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="cover-photo">
            <img key={activeSlide.image} src={activeSlide.image} alt={activeSlide.title}
              loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            {slides.length > 1 && (
              <div className="absolute bottom-4 end-4 flex items-center gap-2 rounded-full bg-black/70 p-1 text-sm text-white">
                <button type="button" onClick={() => setSlideIdx((safeSlideIdx + slides.length - 1) % slides.length)}
                  aria-label={isRtl ? "تصویر قبلی" : "Previous slide"} className="rounded-full p-2.5 hover:bg-white/20">
                  <PrevIcon size={18} />
                </button>
                <span dir="ltr">{formatNumber(safeSlideIdx + 1, lang)} / {formatNumber(slides.length, lang)}</span>
                <button type="button" onClick={() => setSlideIdx((safeSlideIdx + 1) % slides.length)}
                  aria-label={isRtl ? "تصویر بعدی" : "Next slide"} className="rounded-full p-2.5 hover:bg-white/20">
                  <NextIcon size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6B. Gift Coffrets, Digital Gift Card & Studio Gallery */}
      <BoutiqueExtras
        t={t}
        lang={lang}
        bundles={bundles}
        onAddBundle={onAddBundle}
        onAddGiftCard={onAddGiftCard}
      />

      <GalleryMosaic t={t} lang={lang} tiles={socialGallery} products={visibleProducts} onQuickView={onQuickView} />

      <AtelierIntro t={t} lang={lang} onEnterServices={onEnterServices} />

      {/* 7. Editorial Heritage Story Section */}
      <section
        id="heritage"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-soft)]"
      >
        <div>
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="overflow-hidden">
                <img
                  src="./images/cat-decorative-paper.jpg"
                  alt={activeStory.title}
                  loading="lazy"
                  decoding="async"
                  width="500"
                  height="500"
                  className="aspect-[4/3] md:aspect-square w-full max-h-[380px] rounded-[2px] object-cover"
                />
              </div>
            </div>

            <div className="space-y-4 md:col-span-7 md:ps-6">
              <h2 className="text-2xl sm:text-3xl font-bold leading-snug text-[var(--ink-main)]">
                {activeStory.title}
              </h2>
              <p className="max-w-prose text-sm sm:text-base leading-loose text-[var(--ink-body)]">
                {activeStory.body}
              </p>
            </div>
          </div>
        </div>
      </section>

      <TrustSection t={t} lang={lang} values={activeValueStrip} shipping={shipping} contact={contact} />
    </main>
  );
}
