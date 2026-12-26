import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Check,
  FileText,
  Trash2,
  Plus,
  Minus,
  ChevronDown,
  Type,
  Palette,
} from "lucide-react";
import {
  PRINT_TYPES,
  PAPER_SIZES,
  PAPER_STOCKS,
  BINDING_OPTIONS,
  calculatePrintQuote,
  clampCount,
  formatPrice,
  formatNumber,
} from "../utils/pricing";
import { printChoices } from "../data/printChoices";
import Live3DPreview, { COVER_THEMES } from "./Live3DPreview";

// Service cards with a preset prefill the calculator; others are information only.
const SERVICE_PRESETS = {
  book: { printType: "bw", size: "A5", sides: "double", paperStock: "tahrir80", binding: "perfect" },
  "bw-digital": { printType: "bw", size: "A4", sides: "double", paperStock: "tahrir80", binding: "spiral" },
  "color-laser": { printType: "color", size: "A4", sides: "double", paperStock: "glossy135", binding: "saddle" },
  "binding-thesis": { printType: "bw", size: "A4", sides: "single", paperStock: "tahrir100", binding: "hardcover" },
  "arch-plot": { printType: "plot", size: "A3", sides: "single", paperStock: "cotton240", binding: "none" },
  "stickers-labels": { printType: "sticker", size: "A4", sides: "single", paperStock: "glossy135", binding: "none" },
  "corp-packaging": { printType: "color", size: "A4", sides: "single", paperStock: "kraft", binding: "hardcover" },
};

const SELECTED = "border-[var(--accent-pine)] bg-[var(--accent-pine)] text-white";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export default function ServicesPortal({
  t,
  lang,
  preset,
  pricingOverrides = null,
  servicesList = [],
  tieredPriceRows = [],
  servicesFaq = [],
  onBackToStore,
  printDraft,
  onAddServiceJob,
}) {
  const isRtl = lang === "fa";
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  const initialChoice = printChoices.find(choice => choice.id === preset);
  const draftKey = initialChoice?.id || "default";
  const [config, setConfig] = useState(() => printDraft.current?.[draftKey]?.config ?? {
    ...SERVICE_PRESETS[initialChoice?.id || "bw-digital"],
    pages: preset === "stickers-labels" ? 1 : 48,
    copies: 1,
  });
  const [coverTheme, setCoverTheme] = useState(() =>
    printDraft.current?.[draftKey]?.coverTheme ?? (preset === "binding-thesis" ? "pine" : "ivory")
  );

  // Keep only print settings while switching sections, never the file or cover text.
  useEffect(() => {
    printDraft.current[draftKey] = { config, coverTheme };
  }, [config, coverTheme, printDraft, draftKey]);
  const [customTitle, setCustomTitle] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [countDrafts, setCountDrafts] = useState({}); // raw pages/copies text while typing
  const pct = (rate) => `${formatNumber(Math.round(rate * 100), lang)}${isRtl ? "٪" : "%"}`;


  const quote = calculatePrintQuote(config, pricingOverrides);
  const activePreset = Object.keys(SERVICE_PRESETS).find(id =>
    Object.entries(SERVICE_PRESETS[id]).every(([key, value]) => config[key] === value)
  );
  const duplexDisabled =
    config.printType === "plot" || config.printType === "sticker";

  useEffect(() => {
    return () => {
      if (uploadedFile?.previewUrl) {
        URL.revokeObjectURL(uploadedFile.previewUrl);
      }
    };
  }, [uploadedFile]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedFile?.previewUrl) URL.revokeObjectURL(uploadedFile.previewUrl);
    const previewUrl = file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : null;
    setUploadedFile({ name: file.name, previewUrl, size: file.size });
  };

  const fileSizeLabel = (bytes) =>
    bytes > 1024 * 1024
      ? `${formatNumber(Number((bytes / (1024 * 1024)).toFixed(2)), lang)} ${isRtl ? "مگابایت" : "MB"}`
      : `${formatNumber(Math.max(1, Math.round(bytes / 1024)), lang)} ${isRtl ? "کیلوبایت" : "KB"}`;

  const setCount = (field, max, value) => {
    setConfig((prev) => ({ ...prev, [field]: clampCount(value, max) }));
  };

  // Rows published before discountRate existed only carry a Persian-digit string.
  const tierDiscount = (row) => {
    if (typeof row.discountRate === "number") return row.discountRate > 0 ? pct(row.discountRate) : "-";
    const legacy = String(row.discount || "-");
    return isRtl ? legacy : legacy.replace(/[۰-۹]/g, (d) => PERSIAN_DIGITS.indexOf(d)).replace("٪", "%");
  };

  const handlePrintTypeChange = (typeId) => {
    const isSheetOnly = typeId === "plot" || typeId === "sticker";
    setConfig((prev) => ({
      ...prev,
      printType: typeId,
      sides: isSheetOnly ? "single" : prev.sides,
      binding: isSheetOnly ? "none" : prev.binding,
    }));
  };

  const applyServicePreset = (serviceId) => {
    setConfig((prev) => ({ ...prev, ...SERVICE_PRESETS[serviceId] }));
    if (serviceId === "binding-thesis") setCoverTheme("pine");
    else if (serviceId === "corp-packaging") setCoverTheme("kraft");
    else setCoverTheme("ivory");
    document
      .getElementById("quote-calculator")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAddToBag = () => {
    const typeName = t.printTypeNames[config.printType];
    const stockName = t.paperStockNames[config.paperStock];
    const bindingName = t.bindingNames[config.binding];
    const finish = config.binding !== "none" ? COVER_THEMES.find(theme => theme.id === coverTheme) : null;
    const metaParts = [
      `${config.size}`,
      `${formatNumber(config.pages, lang)} ${lang === "fa" ? "صفحه" : "p"} × ${formatNumber(config.copies, lang)} ${
        lang === "fa" ? "نسخه" : "copies"
      }`,
      t.sideNames[config.sides],
      stockName,
      bindingName,
      isRtl ? finish?.labelFa : finish?.labelEn,
      config.binding !== "none" ? customTitle.trim() : null,
      uploadedFile ? uploadedFile.name : null,
    ].filter(Boolean);

    onAddServiceJob({
      key: `svc-${Date.now()}`,
      kind: "service",
      spec: {
        ...config,
        cover: finish && { fa: finish.labelFa, en: finish.labelEn },
        customTitle: config.binding !== "none" ? customTitle.trim() : null,
        fileName: uploadedFile?.name || null,
      },
      title: `${typeName} (${config.size})`,
      meta: metaParts.join(" · "),
      unitPrice: quote.total,
      qty: 1,
      image: activePreset ? `./images/print-${activePreset}.webp` : "./images/press.webp",
    });
  };

  return (
    <main className="print-studio animate-page-in">
      <section className="press-intro">
        <div className="mx-auto grid max-w-7xl items-center md:grid-cols-2">
          <div className="px-5 py-7 sm:px-6 md:py-10 md:pe-10">
            <button type="button" onClick={onBackToStore} className="inline-flex items-center gap-2 text-sm hover:underline md:hidden">
              <BackArrow size={16} aria-hidden="true" />{t.nav.backToShop}
            </button>

            <h1 className="mt-3 text-3xl font-bold sm:text-4xl lg:text-5xl">{t.servicesHeroTitle}</h1>
            <p className="mt-3 max-w-md text-sm leading-7 sm:text-base">{t.servicesHeroDesc}</p>
            <div className="mt-5 flex flex-wrap items-center gap-5">
              <button type="button" className="press-start" onClick={() => document.getElementById("quote-calculator").scrollIntoView()}>
                {isRtl ? "شروع سفارش" : "Start an order"}<ChevronDown size={18} />
              </button>
              <button type="button" className="py-3 text-sm underline underline-offset-4" onClick={() => document.getElementById("rates").scrollIntoView()}>
                {isRtl ? "جدول تعرفه‌ها" : "View price list"}
              </button>
            </div>
          </div>
          <img src="./images/bindery.webp" alt="" width="1536" height="1024"
            className="w-full h-40 md:h-full max-h-[365px] object-cover" />
        </div>
      </section>
      <section id="quote-calculator" className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
        <h2 className="text-2xl font-bold">{t.calcTitle}</h2>
        <div role="group" aria-label={isRtl ? "نمونه سفارش‌ها" : "Print presets"} className="preset-options my-5">
          {printChoices.map(choice => (
            <button type="button" key={choice.id} aria-pressed={activePreset === choice.id}
              onClick={() => applyServicePreset(choice.id)}>
              <img className="preset-image" src={`./images/print-${choice.id}.webp`} alt="" />
              {choice[lang]}
              {activePreset === choice.id && <Check size={18} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className="grid gap-5 md:grid-cols-12 items-start">
          {/* Configurator Form */}
          <div className="quote-form min-w-0 space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 md:col-span-7 lg:col-span-8">
            <div className="mobile-quote md:hidden">
              <div aria-live="polite"><span className="block text-xs">{t.orderSummary.total}</span>
                <strong>{formatPrice(quote.total, lang)}</strong>
              </div>
              <button type="button" onClick={() => {
                const summary = document.getElementById("summary");
                summary.focus({ preventScroll: true });
                summary.scrollIntoView({ block: "start" });
              }}>
                {isRtl ? "بررسی سفارش" : "Review order"} <ChevronDown size={16} />
              </button>
            </div>
            {/* Print Type */}
            <div>
              <span className="mb-2 block text-xs font-bold text-[var(--ink-main)]">
                {t.calcLabels.printType}
              </span>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {PRINT_TYPES.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    aria-pressed={config.printType === pt.id}
                    onClick={() => handlePrintTypeChange(pt.id)}
                    className={`rounded-xl border px-2.5 py-2.5 text-start text-xs font-semibold transition ${
                      config.printType === pt.id
                        ? SELECTED
                        : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--ink-main)] hover:border-[var(--accent-gold)]"
                    }`}
                  >
                    {t.printTypeNames[pt.id]}
                  </button>
                ))}
              </div>
            </div>

            {/* Pages & Copies Steppers */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { field: "pages", label: t.calcLabels.pages, max: 5000 },
                { field: "copies", label: t.calcLabels.copies, max: 2000 },
              ].map(({ field, label, max }) => (
                <div key={field}>
                  <label
                    htmlFor={`calc-${field}`}
                    className="mb-1.5 block text-xs font-bold text-[var(--ink-main)]"
                  >
                    {label}
                  </label>
                  <div className="flex items-center justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] p-1">
                    <button
                      type="button"
                      aria-label={`${isRtl ? "کاهش" : "Decrease"}: ${label}`}
                      onClick={() => setCount(field, max, config[field] - 1)}
                      className="inline-flex shrink-0 h-9 w-9 items-center justify-center rounded-[2px] bg-[var(--bg-surface)] text-[var(--ink-main)] hover:bg-[#663c27] hover:text-white"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <input
                      id={`calc-${field}`}
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      value={countDrafts[field] ?? config[field]}
                      onChange={(e) => {
                        // Keep the raw text (even empty) while typing; the quote uses the last valid count.
                        const raw = e.target.value;
                        if (!/^[0-9۰-۹٠-٩]*$/.test(raw)) return;
                        setCountDrafts((d) => ({ ...d, [field]: raw }));
                        if (raw !== "") setCount(field, max, raw);
                      }}
                      onBlur={() => setCountDrafts((d) => ({ ...d, [field]: undefined }))}
                      className="tabular-nums min-w-0 w-full bg-transparent text-center text-sm font-bold text-[var(--ink-main)]"
                    />
                    <button
                      type="button"
                      aria-label={`${isRtl ? "افزایش" : "Increase"}: ${label}`}
                      onClick={() => setCount(field, max, config[field] + 1)}
                      className="inline-flex shrink-0 h-9 w-9 items-center justify-center rounded-[2px] bg-[var(--bg-surface)] text-[var(--ink-main)] hover:bg-[#663c27] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Size & Sides */}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              <div>
                <span className="mb-2 block text-xs font-bold text-[var(--ink-main)]">
                  {t.calcLabels.size}
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {PAPER_SIZES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={config.size === s.id}
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, size: s.id }))
                      }
                      className={`font-latin-ui rounded-xl border py-1.5 text-center text-xs font-bold transition ${
                        config.size === s.id
                          ? SELECTED
                          : "border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--ink-main)] hover:border-[var(--accent-gold)]"
                      }`}
                    >
                      {s.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-bold text-[var(--ink-main)]">
                  {t.calcLabels.sides}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {["single", "double"].map((side) => (
                    <button
                      key={side}
                      type="button"
                      disabled={duplexDisabled && side === "double"}
                      aria-pressed={config.sides === side && !(duplexDisabled && side === "double")}
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, sides: side }))
                      }
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
                        config.sides === side &&
                        !(duplexDisabled && side === "double")
                          ? SELECTED
                          : "border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--ink-main)]"
                      }`}
                    >
                      {t.sideNames[side]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Paper Stock & Binding */}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-paper-stock"
                  className="mb-1.5 block text-xs font-bold text-[var(--ink-main)]"
                >
                  {t.calcLabels.paperStock}
                </label>
                <select
                  id="calc-paper-stock"
                  value={config.paperStock}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      paperStock: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-xs sm:text-sm font-medium text-[var(--ink-main)]"
                >
                  {PAPER_STOCKS.map((st) => (
                    <option key={st.id} value={st.id} className="bg-[var(--bg-surface)] text-[var(--ink-main)]">
                      {t.paperStockNames[st.id]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="calc-binding"
                  className="mb-1.5 block text-xs font-bold text-[var(--ink-main)]"
                >
                  {t.calcLabels.binding}
                </label>
                <select
                  id="calc-binding"
                  disabled={duplexDisabled}
                  value={config.binding}
                  onChange={(e) => {
                    const nextBinding = e.target.value;
                    setConfig((prev) => ({
                      ...prev,
                      binding: nextBinding,
                    }));
                    if (nextBinding === "hardcover") setCoverTheme("pine");
                  }}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-xs sm:text-sm font-medium text-[var(--ink-main)] disabled:opacity-50"
                >
                  {BINDING_OPTIONS.map((b) => (
                    <option key={b.id} value={b.id} className="bg-[var(--bg-surface)] text-[var(--ink-main)]">
                      {t.bindingNames[b.id]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {config.binding !== "none" && <>
              {/* Cover Color Theme Picker */}
              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-main)]">
                  <Palette className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>{t.calcLabels.coverThemeLabel}</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {COVER_THEMES.map((theme) => {
                    const selected = coverTheme === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setCoverTheme(theme.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition ${
                          selected
                            ? SELECTED
                            : "border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--ink-main)] hover:border-[var(--accent-gold)]"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                          style={{ backgroundColor: theme.bg }}
                        />
                        <span>{lang === "fa" ? theme.labelFa : theme.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Foil / Cover Title Live Input */}
              <div>
                <label
                  htmlFor="calc-monogram"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-main)]"
                >
                  <Type className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>{t.calcLabels.monogramTitle}</span>
                </label>
                <input
                  id="calc-monogram"
                  type="text"
                  maxLength={42}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={t.calcLabels.monogramPlaceholder}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-xs sm:text-sm text-[var(--ink-main)] placeholder:text-[var(--ink-sub)]"
                />
              </div>

            </>}
            {/* File Attachment Dropzone */}
            <div>
              <span className="mb-1.5 block text-xs font-bold text-[var(--ink-main)]">
                {t.calcLabels.uploadTitle}
              </span>
              {uploadedFile && <p className="mb-2 text-sm text-[var(--ink-sub)]">
                {isRtl ? "فقط نام فایل ثبت می‌شود. فایل را جداگانه برای دفتر بفرستید." : "Only the filename is saved. Send the file separately to the studio."}
              </p>}
              {uploadedFile ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--accent-pine)]/40 bg-[var(--bg-soft)] px-3.5 py-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    {uploadedFile.previewUrl ? (
                      <img
                        src={uploadedFile.previewUrl}
                        alt={uploadedFile.name}
                        width="36"
                        height="36"
                        className="h-9 w-9 shrink-0 rounded-[2px] object-cover border border-[var(--border-strong)]"
                      />
                    ) : (
                      <FileText className="h-5 w-5 shrink-0 text-[var(--accent-pine)]" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs sm:text-sm font-bold text-[var(--ink-main)] font-latin-ui">
                        {uploadedFile.name}
                      </p>
                      <p className="text-xs text-[var(--ink-sub)]">
                        {fileSizeLabel(uploadedFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedFile(null)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--accent-crimson)]/40 px-2.5 py-1 text-xs font-semibold text-[var(--accent-crimson)] hover:bg-[var(--accent-crimson)] hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.calcLabels.removeFile}</span>
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[4px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-4 text-center transition hover:border-[var(--accent-pine)] hover:bg-[var(--bg-soft)]">
                  <Upload className="h-5 w-5 text-[var(--accent-pine)]" aria-hidden="true" />
                  <span className="text-xs font-bold text-[var(--ink-main)]">
                    {t.calcLabels.chooseFile}
                  </span>
                  <span className="text-xs text-[var(--ink-sub)]">
                    {t.calcLabels.uploadHint}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.ai,.zip"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Sticky Dark Order Summary + Live Bindery 3D Preview */}
          <aside tabIndex={-1} id="summary" className="min-w-0 rounded-2xl bg-[#241a15] p-4 sm:p-5 text-white md:col-span-5 lg:col-span-4 md:sticky md:top-[148px] md:max-h-[calc(100dvh-164px)] md:overflow-y-auto space-y-4">
            <h2 className="text-lg font-bold text-white">{t.orderSummary.title}</h2>
            <p className="text-sm leading-6 text-[#f7eddb]">
              {t.printTypeNames[config.printType]} · {config.size} · {t.sideNames[config.sides]} · {t.bindingNames[config.binding]}
            </p>

            <div aria-live="polite">
              <p className="text-xs text-[#f4efe4]">
                {t.orderSummary.total}
              </p>
              <p key={quote.total} className="quote-total tabular-nums mt-0.5 text-2xl font-bold text-white">
                {formatPrice(quote.total, lang)}
              </p>
            </div>

            <details className="print-receipt">
              <summary>{isRtl ? "ریز هزینه‌ها" : "Price breakdown"}</summary>
              <dl>
                <div><dt>{isRtl ? "چاپ و کاغذ" : "Printing and paper"}</dt><dd>{formatPrice(quote.printAndPaper, lang)}</dd></div>
                <div><dt>{isRtl ? "صحافی" : "Binding"}</dt><dd>{formatPrice(quote.bindingCost, lang)}</dd></div>
                {quote.discountAmount > 0 && <div><dt>{t.orderSummary.discount} ({pct(quote.discountRate)})</dt><dd>{formatPrice(-quote.discountAmount, lang)}</dd></div>}
                {quote.minimumAdjustment > 0 && <div><dt>{isRtl ? "تفاوت تا حداقل سفارش" : "Minimum charge adjustment"}</dt><dd>{formatPrice(quote.minimumAdjustment, lang)}</dd></div>}
                <div><dt>{t.orderSummary.total}</dt><dd>{formatPrice(quote.total, lang)}</dd></div>
              </dl>
            </details>

            <button
              type="button"
              onClick={handleAddToBag}
              className="w-full rounded-xl bg-[#663c27] px-4 py-3 text-xs sm:text-sm font-bold text-white transition hover:opacity-90"
            >
              {t.orderSummary.addJobBtn}
            </button>

            <Live3DPreview
              config={config}
              customTitle={config.binding !== "none" ? customTitle : ""}
              coverTheme={coverTheme}
              uploadedPreviewUrl={uploadedFile?.previewUrl}
              lang={lang}
              t={t}
            />

            <div className="space-y-1.5 border-y border-white/15 py-2.5 text-xs">
              <div className="flex justify-between text-[#f4efe4]">
                <span>{t.orderSummary.impressions}</span>
                <span className="tabular-nums font-bold text-white">
                  {formatNumber(quote.totalImpressions, lang)}
                </span>
              </div>
              <div className="flex justify-between text-[#f4efe4]">
                <span>{t.orderSummary.sheets}</span>
                <span className="tabular-nums font-bold text-white">
                  {formatNumber(quote.totalSheets, lang)}
                </span>
              </div>
              <div className="flex justify-between text-[#f4efe4]">
                <span>{t.orderSummary.perCopy}</span>
                <span className="tabular-nums font-bold text-white">
                  {formatPrice(quote.perCopy, lang)}
                </span>
              </div>
              {quote.discountRate > 0 && (
                <div className="flex justify-between text-[#9BD4B8]">
                  <span>{t.orderSummary.discount}</span>
                  <span className="tabular-nums font-bold">
                    −{pct(quote.discountRate)} (−
                    {formatPrice(quote.discountAmount, lang)})
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#f4efe4]">
                <span>{t.orderSummary.turnaround}</span>
                <span className="tabular-nums font-semibold text-[#f1d597]">
                  {t.orderSummary.approxPrefix}{" "}
                  {formatNumber(quote.turnaroundHours, lang)} {t.orderSummary.hours}
                </span>
              </div>
            </div>

            {quote.nextTier && (
              <div className="rounded-xl bg-white/10 px-3 py-2 text-xs space-y-1">
                <div className="flex justify-between gap-3 text-[#f1d597]">
                  <span>
                    {t.orderSummary.nextTierHint
                      ? `${t.orderSummary.nextTierHint} ${pct(quote.nextTier.rate)}`
                      : isRtl
                        ? `تا تخفیف ${pct(quote.nextTier.rate)} پلکانی`
                        : `Next ${pct(quote.nextTier.rate)} tier`}
                  </span>
                  <span className="tabular-nums shrink-0 font-bold">
                    {formatNumber(quote.totalImpressions, lang)} /{" "}
                    {formatNumber(quote.nextTier.minImpressions, lang)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-white/15">
                  <div
                    className="h-full bg-[#f1d597] transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (quote.totalImpressions / quote.nextTier.minImpressions) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

          </aside>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Hairline 4-Column Atelier Specifications Strip */}
        <div className="mt-5 grid divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse">
          {t.trustBar.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3 px-4 py-4">
              <div>
                <h2 className="text-xs font-bold text-[var(--ink-main)]">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-sub)]">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6 Numbered Services Catalog (Semantic Buttons) */}
      <section id="service-list" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink-main)]">
            {t.servicesSectionTitle}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {servicesList.map((srv) => {
            const loc = srv[lang] || srv.fa;
            const hasPreset = Boolean(SERVICE_PRESETS[srv.id]);
            const Card = hasPreset ? "button" : "div";
            return (
              <div key={srv.id}>
                <Card
                  {...(hasPreset ? { type: "button", onClick: () => applyServicePreset(srv.id) } : {})}
                  className={`group flex h-full w-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-start transition-colors ${
                    hasPreset ? "hover:border-[var(--accent-gold)]" : ""
                  }`}
                >
                  <div className="w-full">
                    {hasPreset && <img src={`./images/print-${srv.id}.webp`} alt="" loading="lazy" className="mb-4 aspect-[5/3] w-full rounded-lg object-cover" />}
                    <div className="flex items-center justify-start">
                      <span className="tabular-nums rounded-[2px] bg-[var(--bg-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-main)]">
                        {t.startingFrom} {formatPrice(srv.startingPrice, lang)}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[var(--ink-main)]">
                      {loc.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-sub)]">
                      {loc.desc}
                    </p>
                  </div>
                  <span className="mt-4 block w-full border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--accent-pine)]">
                    {loc.unit}
                    {hasPreset && <span className="float-end underline underline-offset-4">{isRtl ? "انتخاب" : "Select"}</span>}
                  </span>
                </Card>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tiered Pricing & Atelier Specifications */}
      <section id="rates" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <h3 className="mb-5 text-xl font-bold text-[var(--ink-main)]">
            {t.priceTableTitle}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--ink-sub)]">
                  <th className="py-3 text-start font-semibold">
                    {t.priceTableCols.tier}
                  </th>
                  <th className="py-3 text-start font-semibold">
                    {t.priceTableCols.bw}
                  </th>
                  <th className="py-3 text-start font-semibold">
                    {t.priceTableCols.color}
                  </th>
                  <th className="py-3 text-start font-semibold">
                    {t.priceTableCols.discount}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {tieredPriceRows.map((row, idx) => (
                  <tr
                    key={idx}
                    className={row.best ? "bg-[var(--accent-crimson)]/10 font-bold" : ""}
                  >
                    <td className="py-3.5 text-[var(--ink-main)]">{row.tier[lang]}</td>
                    <td className="tabular-nums py-3.5 text-[var(--ink-main)]">{formatPrice(row.bwA4, lang)}</td>
                    <td className="tabular-nums py-3.5 text-[var(--ink-main)]">{formatPrice(row.colorA4, lang)}</td>
                    <td className="tabular-nums py-3.5">
                      {row.best ? (
                        <span className="inline-flex rounded-[2px] bg-[var(--accent-crimson)] px-2.5 py-0.5 text-xs font-bold text-white">
                          {tierDiscount(row)}
                        </span>
                      ) : (
                        <span className="text-[var(--accent-pine)] font-semibold">
                          {tierDiscount(row)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Corporate & Atelier Specs Band */}
        <div className="rounded-2xl bg-[#241a15] p-7 sm:p-10 text-[#FAF6EE]">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="space-y-3 lg:col-span-6">
              <h3 className="text-2xl font-bold text-white">
                {t.wholesaleTitle}
              </h3>
              <p className="text-sm leading-relaxed text-[#D7E3DC]">
                {t.wholesaleDesc}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6">
              {t.kpis.map((kpi, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/15 bg-white/10 p-4 text-center"
                >
                  <p className="tabular-nums text-lg sm:text-xl font-bold text-white">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#D7E3DC]">
                    {kpi.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services FAQ Accordion */}
      <section id="faq" className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-6">
        <h2 className="mb-6 text-center text-2xl font-bold text-[var(--ink-main)]">
          {t.faqTitle}
        </h2>
        <div className="space-y-3">
          {servicesFaq.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            const loc = item[lang] || item.fa;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm font-bold text-[var(--ink-main)]"
                >
                  <span>{loc.q}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-[var(--accent-pine)] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[var(--border-subtle)] px-5 py-4 text-xs sm:text-sm leading-relaxed text-[var(--ink-body)]">
                    {loc.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
