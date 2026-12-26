import { useState } from "react";
import { Gift, Plus, RotateCw } from "lucide-react";
import { formatPrice } from "../utils/pricing";

const GIFT_AMOUNTS = [500000, 1000000, 2000000, 5000000];

const CARD_FINISHES = {
  pine: {
    bg: "#123126",
    text: "#F3E4BD",
    border: "#D6B36A",
    accent: "#E7D19F",
  },
  ivory: {
    bg: "#F7F3EB",
    text: "#14201A",
    border: "#A68243",
    accent: "#183E30",
  },
  obsidian: {
    bg: "#0D0E0D",
    text: "#F4EFE6",
    border: "#D6B36A",
    accent: "#D6B36A",
  },
};

export default function BoutiqueExtras({
  t,
  lang,
  bundles = [],
  onAddBundle,
  onAddGiftCard,
}) {
  const [cardAmount, setCardAmount] = useState(1000000);
  const [cardDesign, setCardDesign] = useState("pine");
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");

  const [showNote, setShowNote] = useState(false);
  const finish = CARD_FINISHES[cardDesign] || CARD_FINISHES.pine;

  const handleGiftCardSubmit = (e) => {
    e.preventDefault();
    onAddGiftCard({
      amount: cardAmount,
      design: cardDesign,
      recipient: recipient.trim(),
      message: message.trim(),
    });
  };

  return (
    <div className="space-y-14 pb-12">
      {/* 1. Curated Gift Coffrets ("COFFRETS & LOTS") */}
      <section id="coffrets" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink-main)]">
                {t.bundles.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-sub)]">
                {t.bundles.subtitle}
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {bundles.map((bundle) => {
              const loc = bundle[lang] || bundle.fa;
              return (
                <article
                  key={bundle.id}
                  className="group flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] bg-[var(--bg-soft)]">
                      <img
                        src={bundle.image}
                        alt={loc.title}
                        loading="lazy"
                        decoding="async"
                        width="600"
                        height="450"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2.5 start-2.5 rounded-[2px] bg-[var(--accent-crimson)] px-2.5 py-1 text-xs font-bold text-white">
                        {t.bundles.saveLabel}
                      </span>
                    </div>

                    <div className="pt-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wider text-[var(--ink-sub)]">
                        <span className="font-latin-ui">{bundle.sku}</span>
                        <span className="text-[var(--accent-gold-ink)]">{loc.tag}</span>
                      </div>
                      <h3 className="text-base font-bold text-[var(--ink-main)]">
                        {loc.title}
                      </h3>
                      <p className="text-sm leading-7 text-[var(--ink-sub)]">
                        {loc.items}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="tabular-nums flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-[var(--accent-pine)]">
                        {formatPrice(bundle.price, lang)}
                      </span>
                      <span className="text-xs line-through text-[var(--ink-sub)]">
                        {formatPrice(bundle.originalPrice, lang)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddBundle(bundle)}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-[3px] border border-[var(--ink-main)] py-2.5 text-xs font-semibold text-[var(--ink-main)] transition hover:bg-[var(--ink-main)] hover:text-[var(--bg-page)]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.bundles.addBundleBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Interactive Digital Gift Card ("CARTE-CADEAU") */}
      <section id="gift-card" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div>
          <div className="grid items-center gap-10 border-y border-[var(--border-subtle)] py-12 lg:grid-cols-12">
            <div className="gift-stage lg:col-span-5" style={{
              backgroundImage: "linear-gradient(#130a0470,#130a0490),url(./images/gift-card.webp)",
              "--paper": finish.bg, "--letter": finish.text, "--foil": finish.border, "--accent": finish.accent,
            }}>
              <button type="button" id="gift-preview" className="gift-turn" onClick={() => setShowNote(!showNote)}
                aria-label={showNote ? (lang === "fa" ? "دیدن روی کارت" : "View front") : (lang === "fa" ? "دیدن پشت کارت" : "View back")}>
                <span className="gift-leaf" data-back={showNote}>
                  <span className="gift-face" aria-hidden={showNote}>
                    <svg viewBox="0 0 360 220" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".75">
                      {Array.from({ length: 26 }, (_, i) => (
                        <ellipse key={i} cx="180" cy="110" rx="50" ry="174" transform={"rotate(" + (i * 180 / 26) + " 180 110)"} />
                      ))}
                    </svg>
                    <span dir="ltr" lang="en">IMAGE BOUTIQUE</span>
                    <strong key={cardAmount}>{formatPrice(cardAmount, lang)}</strong>
                    <span>{t.giftCard.cardBadge}</span>
                  </span>
                  <span className="gift-face gift-note" aria-hidden={!showNote}>
                    <bdi>{recipient.trim() || (lang === "fa" ? "برای تو" : "For you")}</bdi>
                    <bdi>{message.trim() || (lang === "fa" ? "پیامتان اینجا نوشته می‌شود" : "Your message goes here")}</bdi>
                    <span dir="ltr">IMAGE BOUTIQUE</span>
                  </span>
                </span>
                <span className="flip-label"><RotateCw size={15} aria-hidden="true" />
                  {showNote ? (lang === "fa" ? "دیدن روی کارت" : "View front") : (lang === "fa" ? "دیدن پشت کارت" : "View back")}
                </span>
              </button>
            </div>

            {/* Gift Card Configurator Form */}
            <form
              onSubmit={handleGiftCardSubmit}
              className="space-y-5 lg:col-span-7"
            >
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink-main)]">
                  {t.giftCard.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--ink-sub)]">
                  {t.giftCard.desc}
                </p>
              </div>

              <div>
                <span className="mb-2 block text-xs font-bold text-[var(--ink-main)]">
                  {t.giftCard.amountLabel}
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {GIFT_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => { setCardAmount(amt); setShowNote(false); }}
                      aria-pressed={cardAmount === amt}
                      className={`tabular-nums rounded-[3px] border px-3 py-2.5 text-xs font-bold transition ${
                        cardAmount === amt
                          ? "border-[var(--accent-pine)] bg-[var(--accent-pine)] text-white"
                          : "border-[var(--border-subtle)] bg-[var(--bg-soft)] text-[var(--ink-main)] hover:border-[var(--accent-gold)]"
                      }`}
                    >
                      {formatPrice(amt, lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-bold text-[var(--ink-main)]">
                  {t.giftCard.designLabel}
                </span>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(CARD_FINISHES).map((key) => {
                    const selected = cardDesign === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => { setCardDesign(key); setShowNote(false); }}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-2 rounded-[3px] border px-3.5 py-2 text-xs font-semibold transition ${
                          selected
                            ? "border-[var(--accent-gold)] bg-[var(--accent-deep)] text-[#FAF6EE]"
                            : "border-[var(--border-strong)] bg-[var(--bg-soft)] text-[var(--ink-main)]"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                          style={{ backgroundColor: CARD_FINISHES[key].bg }}
                        />
                        <span>{t.giftCard.designs[key]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="giftcard-recipient"
                    className="mb-1.5 block text-xs font-bold text-[var(--ink-main)]"
                  >
                    {t.giftCard.recipientLabel}
                  </label>
                  <input
                    id="giftcard-recipient"
                    onFocus={() => setShowNote(true)}
                    type="text"
                    maxLength={40}
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder={t.giftCard.recipientPlaceholder}
                    className="w-full rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-soft)] px-4 py-2.5 text-xs sm:text-sm text-[var(--ink-main)] placeholder:text-[var(--ink-sub)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="giftcard-message"
                    className="mb-1.5 block text-xs font-bold text-[var(--ink-main)]"
                  >
                    {t.giftCard.messageLabel}
                  </label>
                  <textarea
                    id="giftcard-message"
                    onFocus={() => setShowNote(true)}
                    rows={3}
                    maxLength={60}
                    value={message}
                    onChange={(e) => setMessage(e.target.value.replace(/[\r\n]/g, " "))}
                    placeholder={t.giftCard.messagePlaceholder}
                    className="w-full rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-soft)] px-4 py-2.5 text-xs sm:text-sm text-[var(--ink-main)] placeholder:text-[var(--ink-sub)]"
                  />
                </div>
              </div>

              <button type="button" className="btn-quiet w-full lg:hidden" onClick={() => {
                setShowNote(Boolean(recipient.trim() || message.trim()));
                const preview = document.getElementById("gift-preview");
                preview.focus({ preventScroll: true });
                preview.scrollIntoView({ block: "center" });
              }}>
                {lang === "fa" ? "پیش‌نمایش کارت" : "Preview card"}
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-[3px] bg-[var(--accent-crimson)] px-7 py-3.5 text-xs sm:text-sm font-bold text-white transition hover:opacity-90"
              >
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>{t.giftCard.addCardBtn}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
