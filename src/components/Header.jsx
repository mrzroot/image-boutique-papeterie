import { matchesProduct } from "../utils/productSearch.js";
import { useState, useEffect } from "react";
import {
  Search,
  ShoppingBag,
  Heart,
  ChevronDown,
  Menu,
  X,
  Phone,
  ArrowUpRight,
  Sun,
  Moon,
  Store,
  Printer,
  LayoutDashboard,
} from "lucide-react";
import { CATEGORIES } from "../data/catalog";
import { formatPrice, formatNumber } from "../utils/pricing";

export default function Header({
  t,
  lang,
  theme,
  onToggleTheme,
  onToggleLang,
  view,
  onNavigate,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  onOpenBag,
  onToggleWishlistFilter,
  wishlistOnly,
  onQuickView,
  products = [],
  contactPhone = "0935-383-4393",
  hasLocalDraft = false,
}) {
  const printing = view === "services";
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setCollectionsOpen(false);
        setMobileMenuOpen(false);
      }
      if (!printing && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [printing]);

  useEffect(() => {
    if (view !== "shop") setSearchOpen(false);
    setMobileMenuOpen(false);
  }, [view]);

  const handleCategoryClick = (catId) => {
    setSearchOpen(false);
    setCollectionsOpen(false);
    setMobileMenuOpen(false);
    onSelectCategory(catId);
    onNavigate("store", "catalog");
  };

  const quickMatches = !printing && searchQuery.trim()
    ? products.filter((p) => p.visible !== false && matchesProduct(p, searchQuery)).slice(0, 4)
    : [];

  const cleanTelHref = `tel:${String(contactPhone || "09353834393").replace(/[^0-9+]/g, "")}`;

  const printMenu = (
    <>
      {[
        ["quote-calculator", t.calcTitle],
        ["service-list", t.nav.serviceList],
        ["rates", t.nav.printRates],
        ["faq", t.faqTitle],
        ["contact", t.nav.contact],
      ].map(([id, label]) => (
        <button key={id} type="button" onClick={() => {
          setMobileMenuOpen(false);
          onNavigate("services", id);
        }}>{label}</button>
      ))}
      <button type="button" className="portal-switch" onClick={() => onNavigate("store")}>
        <Store size={17} aria-hidden="true" />{t.nav.backToShop}
      </button>
    </>
  );

  return (
    <header
      className="atelier-header sticky top-0 z-40 backdrop-blur-md transition-colors"
      style={{ backgroundColor: "var(--header-bg)" }}
    >
      {/* Boutique masthead */}
      <div
        className="utility-strip text-xs"
        style={{ backgroundColor: "var(--topbar-bg)" }}
      >
        <div className="masthead mx-auto max-w-7xl px-4 sm:px-6">
          <div className="tools flex items-center gap-2">
            <a href={cleanTelHref} className="inline-flex items-center gap-2 whitespace-nowrap hover:underline" dir="ltr">
              <Phone size={15} aria-hidden="true" />
              <span>{contactPhone}</span>
            </a>
            {/* Admin entry: owner-only (draft in this browser) — customers use the store */}
            {(hasLocalDraft || view === "admin") && (
            <button
              type="button"
              onClick={() => onNavigate("admin")}
              aria-label={lang === "fa" ? "داشبورد مدیریت" : "Admin Dashboard"}
              className={`relative inline-flex items-center gap-1 rounded-xl border px-2 py-0.5 text-xs font-semibold transition ${
                view === "admin"
                  ? "border-[#E7D19F] bg-[#E7D19F] text-[#123126]"
                  : "border-current hover:underline"
              }`}
            >
              <LayoutDashboard className="h-3 w-3" aria-hidden="true" />
              <span className="hidden lg:inline">{lang === "fa" ? "مدیریت" : "Admin"}</span>
              {hasLocalDraft && (
                <span
                  title={lang === "fa" ? "تغییرات منتشرنشده" : "Unpublished local draft"}
                  className="h-1.5 w-1.5 rounded-full bg-[#E7D19F]"
                />
              )}
            </button>
            )}

            {/* Obsidian Black / Light Boutique Theme Switcher */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "light" ? t.themeDark : t.themeLight}
              className="inline-flex items-center"
            >
              {theme === "light" ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === "fa" ? "FA / EN، تغییر زبان به انگلیسی" : "FA / EN, switch to Persian"}
              dir="ltr" className="inline-flex items-center gap-1 font-semibold tracking-wider"
            >
              <span
                className={
                  lang === "fa" ? "underline underline-offset-4" : "opacity-65"
                }
              >
                FA
              </span>
              <span className="opacity-40">/</span>
              <span
                className={
                  lang === "en" ? "underline underline-offset-4" : "opacity-65"
                }
              >
                EN
              </span>
            </button>
          </div>
        {/* Mobile Menu Button (< 768px only) */}
        <button
          type="button"
          onClick={() => { setSearchOpen(false); setMobileMenuOpen((v) => !v); }}
          className="menu-toggle inline-flex h-11 w-11 items-center justify-center md:hidden"
          aria-label={lang === "fa" ? "منو" : "Menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        <button type="button" onClick={() => onNavigate(printing ? "services" : "store")} className="studio-brand">
          <img src="./mark.svg" alt="" width="42" height="42" />
          <span>{lang === "fa" ? t.brandMain : "Image Boutique"}
            <small lang="en" dir="ltr">{printing ? "PRINT STUDIO" : "PAPETERIE"}</small>
          </span>
        </button>

        {/* End Side Actions */}
        <div className="studio-actions flex items-center gap-1.5">
          {!printing && <>
          <button
            type="button"
            onClick={() => { setMobileMenuOpen(false); setSearchOpen((prev) => !prev); }}
            aria-label={lang === "fa" ? "جستجو" : "Search"}
            aria-expanded={searchOpen}
            className={`inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border transition ${
              searchOpen
                ? "border-[var(--accent-pine)] bg-[var(--accent-pine)] text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-main)] hover:border-[var(--accent-gold)]"
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleWishlistFilter();
              onNavigate("store", "catalog");
            }}
            aria-label={t.wishlist}
            className={`relative hidden md:inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
              wishlistOnly
                ? "border-[var(--accent-crimson)] bg-[var(--accent-crimson)]/15 text-[var(--accent-crimson)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-main)] hover:border-[var(--accent-gold)]"
            }`}
          >
            <Heart
              aria-hidden="true"
              className={`h-4 w-4 ${wishlistOnly ? "fill-current" : ""}`}
            />
            {wishlistCount > 0 && (
              <span className="tabular-nums absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-pine)] px-1 text-xs font-bold text-white font-latin-ui">
                {formatNumber(wishlistCount, lang)}
              </span>
            )}
          </button>

          </>}
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={t.bag}
            className="relative inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">{t.bag}</span>
            {cartCount > 0 && (
              <span key={cartCount} className="cart-count tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-crimson)] px-1.5 text-xs font-bold text-white font-latin-ui">
                {formatNumber(cartCount, lang)}
              </span>
            )}
          </button>
        </div>
        </div>
      </div>

      {/* Desktop Storefront Links */}
        <nav
          aria-label={lang === "fa" ? "منوی اصلی" : "Primary"}
          className="studio-nav hidden md:flex items-center gap-4 lg:gap-5 text-xs lg:text-sm font-medium text-[var(--ink-main)]"
        >
          {printing ? printMenu : <>
          <button
            type="button"
            onClick={() => onNavigate("store")}
            aria-current={view === "store" ? "page" : undefined}
            className={`transition hover:text-[var(--accent-gold)] whitespace-nowrap ${
              view === "store" ? "font-bold text-[var(--accent-pine)]" : ""
            }`}
          >
            {t.nav.home}
          </button>

          {/* Collections Dropdown */}
          <div
            className="relative"
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setCollectionsOpen(false); }}
          >
            <button
              type="button"
              aria-expanded={collectionsOpen}
              aria-current={view === "shop" ? "page" : undefined}
              onClick={() => setCollectionsOpen((o) => !o)}
              className="inline-flex items-center gap-1 transition hover:text-[var(--accent-gold)] whitespace-nowrap"
            >
              <span>{t.nav.collections}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </button>
            {collectionsOpen && (
              <div className="absolute start-0 top-full w-72 z-50 text-[var(--ink-main)]">
                <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-atelier">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[var(--ink-main)] transition hover:bg-[var(--bg-soft)] group"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={cat.image}
                          alt=""
                          width="36"
                          height="36"
                          className="h-9 w-9 rounded-xl object-cover border border-[var(--border-subtle)]"
                        />
                        <span className="font-medium">
                          {t.categoryNames[cat.id]}
                        </span>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-sub)] opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate("store", "favorites")}
            className="hidden lg:inline-block transition hover:text-[var(--accent-gold)] whitespace-nowrap"
          >
            {t.nav.newArrivals}
          </button>

          <button
            type="button"
            onClick={() => onNavigate("store", "heritage")}
            className="hidden lg:inline-block transition hover:text-[var(--accent-gold)] whitespace-nowrap"
          >
            {t.nav.story}
          </button>

          <button type="button" onClick={() => onNavigate("store", "new-arrivals")}>
            {lang === "fa" ? "تازه‌ها" : "New arrivals"}
          </button>
          <button type="button" onClick={() => onNavigate("store", "gift-card")}>{t.nav.gifts}</button>
          <button type="button" onClick={() => document.getElementById("contact")?.scrollIntoView()}>
            {t.nav.contact}
          </button>
          <button type="button" className="portal-switch" onClick={() => onNavigate("services")}>
            <Printer size={17} aria-hidden="true" />{t.nav.servicesPortal}
          </button>
          </>}
        </nav>



      {/* Spotlight Search Drawer */}
      {!printing && searchOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-4 sm:px-6 animate-page-in">
          <div className="mx-auto max-w-3xl space-y-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5">
              <Search className="h-4 w-4 text-[var(--accent-pine)]" aria-hidden="true" />
              <label htmlFor="boutique-search" className="sr-only">
                {t.searchPlaceholder}
              </label>
              <input
                id="boutique-search"
                onKeyDown={e => { if (e.key === "Enter") setSearchOpen(false); }}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  if (view !== "shop") onSelectCategory("all");
                  onSearchChange(e.target.value);
                  if (view !== "shop") onNavigate("shop");
                }}
                placeholder={t.searchPlaceholder}
                className="w-full bg-transparent text-sm text-[var(--ink-main)] placeholder:text-[var(--ink-sub)]"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label={lang === "fa" ? "پاک کردن جستجو" : "Clear search"}
                  className="text-xs text-[var(--ink-sub)] hover:text-[var(--ink-main)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {t.searchTags?.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    onSelectCategory("all");
                    onSearchChange(tag);
                    setSearchOpen(false);
                    onNavigate("store", "catalog");
                  }}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-main)] transition hover:border-[var(--accent-gold)]"
                >
                  {tag}
                </button>
              ))}
            </div>

            {quickMatches.length > 0 && (
              <div className="grid gap-2 pt-1 sm:grid-cols-2">
                {quickMatches.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onQuickView(prod);
                    }}
                    className="flex items-center gap-3 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-start transition hover:border-[var(--accent-gold)]"
                  >
                    <img
                      src={prod.image}
                      alt=""
                      width="48"
                      height="48"
                      className="h-12 w-12 rounded-xl object-cover bg-[var(--bg-soft)]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[var(--ink-main)]">
                        {(prod[lang] || prod.fa).title}
                      </p>
                      <p className="tabular-nums text-xs font-semibold text-[var(--accent-gold-ink)]">
                        {formatPrice(prod.price, lang)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-4 md:hidden space-y-3 animate-page-in">
          {printing ? (
            <nav className="mobile-print-menu">{printMenu}</nav>
          ) : <>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate("store");
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-3 text-sm font-semibold text-start ${
                view === "store"
                  ? "bg-[var(--accent-pine)] text-white"
                  : "bg-[var(--bg-soft)] text-[var(--ink-main)]"
              }`}
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>{t.nav.home}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate("services");
              }}
              className={`rounded-xl px-3 py-3 text-sm font-semibold text-start ${
                view === "services"
                  ? "bg-[var(--accent-crimson)] text-white"
                  : "bg-[var(--bg-soft)] text-[var(--ink-main)] border border-[var(--border-subtle)]"
              }`}
            >
              {t.nav.servicesPortal}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className="rounded-xl bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-start text-[var(--ink-main)] border border-[var(--border-subtle)]"
              >
                {t.categoryNames[cat.id]}
              </button>
            ))}
          </div>
          </>}
        </div>
      )}
    </header>
  );
}
