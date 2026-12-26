# DESIGN.md — Image Boutique | La Boutique Papeterie

The bilingual home page leads to stationery. The gold navigation button switches between the store and the print studio. Only the studio shows quotes and rates. Both sections share a bag. Use the folio, nib and ribbon still lifes for the three shop collections and the bindery scene for services. Keep campaign artwork separate from product photographs. Stop automatic playback on manual navigation and start paused for reduced motion. The black navigation and four-column footer frame the catalogue. Keep the CMS slideshow below the product rails and the material sampler and interactive desk in the shop.

## Palette and type

Warm paper #FBF8F0, ink #171916, deep green #174E43, black navigation #111111, brass #875C27. Amiri for Persian display titles, Estedad for product names, Vazirmatn for body and controls, Inter for English, Georgia for the English masthead and lead title.

## Radius, Elevation & Glass Discipline
- Use small corners for print imagery, larger radii on calculator controls and circles for swatches.
- **Shadows (R-12)**: Cards sit flat with `1px` crisp borders; elevated shadow (`shadow-2xl` / `shadow-lg`) is reserved exclusively for true floating overlays (modals, order drawer, category dropdown, toast notification).
- **Glass (R-10)**: Subtle backdrop blur strictly on the sticky `<header>` navigation bar only.

## Typography & Accessibility
- Local woff2 files are declared in index.html. Body weight is 400 and bold is 700.
- **WCAG AA & Keyboard (R-25, R-32, R-39)**: Minimum `4.5:1` contrast across both Light and Obsidian themes, native `<button>`/`<a href>` semantics, explicit `cursor: pointer`, visible `2px` brass `:focus-visible` ring on all focusable elements, and `Escape` dismissal for modals and drawers.

## Components
- `ProductCard` is the only product tile (bestsellers, new arrivals, catalog, related): image (object-contain), badge, wishlist, quick view, swatches, title linking to the product page, price, one quiet add-to-bag.
- `StorefrontSections`: `SectionHead`, `CategoryIndex`, `ProductRail`, `GalleryMosaic` (CMS `socialGallery`), `TrustSection` (only facts from the CMS: value strip, shipping threshold, contact).
- Routes: `#/` (curated home), `#/shop` (full catalog with filters), `#/product/:id`, `#/services`, `#/services/:preset`, `#/admin`. The admin entry in the header only shows in a browser holding an unpublished draft; the footer link is the owner's way in.
- Controls in `src/index.css`: `.btn-primary` (green), `.btn-quiet` (outlined ink), `.portal-switch`, `.icon-btn`, `.icon-chip`, `.swatch`, `.variant-pill`, `.qty-stepper`.
- Contrast: small brass text uses `--accent-gold-ink`; dark theme lifts pine/crimson text colours to AA.

## Product imagery & 3D policy
- The real photo is the reference. Never replace a product photo with a generated one; never present invented geometry as the product.
- `ProductMedia` modes: Original photo (default), 3D presentation (the real photo on a board at its true aspect, rotation clamped so no invented sides show), Accurate 360° only when `model3dUrl` (GLB/GLTF) or at least 8 ordered `spinImages` exist. three.js is lazy-loaded.
- The services 3D preview shows the customer's own configured job and uploaded artwork; it is not a product claim.

## Honesty rules
- There is no backend. Orders are stored on the device and sent to the shop by email or SMS; newsletter sign-up opens an email; gift-card codes are issued by the shop after confirmation. Copy must say so.
