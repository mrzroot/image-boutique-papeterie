import { useState } from "react";
import { Phone, Mail, CheckCircle2, LayoutDashboard } from "lucide-react";
import { printChoices } from "../data/printChoices";
import { CATEGORIES } from "../data/catalog";

export default function Footer({ t, lang, contact, announcement, onNavigate, onSelectCategory, printing = false }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const phone = contact?.phone || "0935-383-4393";
  const emailAddr = contact?.email || "atelier@imageboutique.ir";
  const hours = lang === "fa" ? contact?.hoursFa || "شنبه تا پنج‌شنبه · ۱۰ الی ۲۱" : contact?.hoursEn || "Sat - Thu · 10:00 - 21:00";
  const cleanTel = `tel:${String(phone).replace(/[^0-9+]/g, "")}`;

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    // No mailing-list backend: hand the request to the shop by email instead of pretending to store it.
    const subject = lang === "fa" ? "درخواست عضویت در خبرنامه" : "Newsletter sign-up";
    window.location.href = `mailto:${emailAddr}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(email.trim())}`;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer id="contact" className="border-t border-[var(--border-subtle)]">
      {!printing && (<>
      <p className="border-b border-[var(--border-subtle)] px-5 py-4 text-center text-sm">{announcement || t.announcement}</p>
      <section
        className="px-4 py-10 sm:px-6 transition-colors"
        style={{ backgroundColor: "var(--bg-newsletter)" }}
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-start">
          <div className="max-w-lg space-y-1.5">
            <h3 className="text-xl font-bold text-[var(--ink-main)]">
              {t.newsletterTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--ink-sub)]">
              {t.newsletterDesc}
            </p>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-pine)] px-5 py-3 text-xs font-semibold text-white">
              <CheckCircle2 className="h-4 w-4 text-[#9BD4B8]" aria-hidden="true" />
              <span>{t.newsletterSuccess}</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex w-full max-w-md items-center gap-2 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                {t.newsletterPlaceholder}
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.newsletterPlaceholder}
                className="flex-1 bg-transparent px-3.5 py-2 text-xs sm:text-sm text-[var(--ink-main)] placeholder:text-[var(--ink-sub)]"
              />
              <button
                type="submit"
                className="rounded-sm bg-[var(--accent-pine)] px-5 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
              >
                {t.newsletterBtn}
              </button>
            </form>
          )}
        </div>
      </section>
      </>)}

      {/* Contact and navigation */}
      <div
        className="text-[#E6ECE8] border-t border-[var(--accent-gold)]/25"
        style={{ backgroundColor: "var(--footer-bg)" }}
      >
        <div className="footer-columns mx-auto grid max-w-7xl gap-y-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div>
              <p className="brand-mark text-xl text-white">
                {t.brandEn}
              </p>
              <p className="font-editorial italic text-sm text-[#D6B36A]">
                {printing ? "Print Studio" : "La Boutique Papeterie"}
              </p>
            </div>
            <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[#C7D6CD]">
              {printing ? t.servicesHeroDesc : t.footerAbout}
            </p>
            <img src={printing ? "./images/atelier-services.jpg" : "./images/hero-boutique.jpg"} className="h-28 w-full object-cover grayscale" alt="" loading="lazy" />
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#D6B36A]">
              {printing ? t.nav.serviceList : t.footerCols.boutique}
            </h4>
            <ul className="space-y-2 text-xs text-[#DFEAE3]">
              {printing ? printChoices.map(choice => (
                <li key={choice.id}><a href={`#/services/${choice.id}`}>{choice[lang]}</a></li>
              )) : CATEGORIES.filter((c) => c.id !== "all").map(({ id: catId }) => (
                  <li key={catId}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(catId);
                        onNavigate("store", "catalog");
                      }}
                      className="hover:text-white transition"
                    >
                      {t.categoryNames[catId]}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#D6B36A]">
              {printing ? t.nav.servicesPortal : t.brandMain}
            </h4>
            <ul className="space-y-2 text-xs text-[#DFEAE3]">
              {(printing ? [
                ["quote-calculator", t.calcTitle], ["rates", t.nav.printRates], ["faq", t.faqTitle]
              ] : [
                ["favorites", t.nav.newArrivals], ["gift-card", t.nav.gifts], ["heritage", t.nav.story]
              ]).map(([id, label]) => (
                <li key={id}><button type="button" onClick={() => onNavigate(printing ? "services" : "store", id)}>{label}</button></li>
              ))}
              <li>
                <button type="button" onClick={() => onNavigate(printing ? "store" : "services")}>
                  {printing ? t.nav.backToShop : t.nav.servicesPortal}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#D6B36A]">
              {t.footerCols.contact}
            </h4>
            <div className="space-y-2.5 text-xs text-[#DFEAE3]">
              <a
                href={cleanTel}
                className="flex items-center gap-2 hover:text-white font-latin-ui rtl:justify-end"
                dir="ltr"
              >
                <Phone className="h-3.5 w-3.5 text-[#D6B36A]" aria-hidden="true" />
                <span>{phone}</span>
              </a>
              <a
                href={`mailto:${emailAddr}`}
                className="flex items-center gap-2 hover:text-white font-latin-ui rtl:justify-end"
                dir="ltr"
              >
                <Mail className="h-3.5 w-3.5 text-[#D6B36A]" aria-hidden="true" />
                <span>{emailAddr}</span>
              </a>
              <p className="text-xs text-[#B8C8BE] pt-1">{hours}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#B8C8BE] sm:px-6">
            <span>
              © {new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-US", { year: "numeric" }).format(new Date())} {t.brandMain} · {printing ? "Print Studio" : "La Boutique Papeterie"}
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate("admin")}
                className="inline-flex items-center gap-1.5 text-[#E7D19F] hover:text-white transition"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === "fa" ? "پنل مدیریت سایت" : "Admin Dashboard"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
