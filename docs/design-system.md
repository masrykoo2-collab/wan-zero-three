# One Zero Three — Design Strategy & System Foundation

## 1. Mandatory Skills Review & Reconciliation
Both requested design skills were retrieved and inspected directly from their official repositories:
1. **`ai-design-skills` (`elayadesign/ai-design-skills`)** — Inspected `README.md`, `skills/landing-page-design/SKILL.md`, and `skills/figma-designer/SKILL.md`.
   - *Contributions:* Strict Tailwind type scale & named text styles (`Heading 1–6`, `Title 1–5`, `Body 1–6`, `Button-*`, `Caption 1–5`), fixed spacing table (`0` to `96px`), nested radius formula (`inner = outer - gap` when gap `< 32px`), flat surfaces (no background gradients), dark mode surface palette (`#000000`, `#181818`, `#1F1F1F`, `#272727`, `#313131`), single accent `<80%` saturation, Phosphor/Solar/Iconamoon icons, weighted cubic-bezier motion (`0.22, 1, 0.36, 1`), `IntersectionObserver` scroll reveals, mandatory B11 word-by-word Tagline Reveal section, full interactive states, and 390px mobile audit.
2. **`apple-design-skill` (`dickwu/apple-design-skill`)** — Inspected `README.md`, `SKILL.md`, `GEMINI.md`, `AGENTS.md`, `references/cross-platform.md`, and 15 HIG reference files (`design-principles.md`, `branding.md`, `accessibility.md`, `typography.md`, `color.md`, `layout.md`, `right-to-left.md`, `searching.md`, `collections.md`, `motion.md`, `dark-mode.md`, `images.md`, `writing.md`, `buttons.md`, `liquid-glass.md`).
   - *Contributions:* Eight design principles (Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, Delight), 5-lens audit rigor (Accessibility blocking failures, Platform conventions, Craft/anti-template filter, Interaction, Writing), WCAG AA contrast numbers (4.5:1 body, 3:1 large text/UI), 44×44pt mobile touch targets, Liquid Glass layer discipline (blur/translucency ONLY on floating nav/bars/sheets—never on content cards), RTL numeral/icon/alignment rules, and avoiding AI cliché templates.

### Conflicts & Limitations Resolved for One Zero Three
| Topic | Skill Conflict / Gap | Resolution for One Zero Three |
|---|---|---|
| **Arabic Typography** | `ai-design-skills` restricts fonts to `Geist`, `Manrope`, `Geist Mono`, `Poppins`—**none have Arabic glyphs**. `apple-design-skill` relies on `SF Arabic` (Apple OS only, not distributable on web). | **Dual-Script System:** Use an approved `ai-design-skills` Latin font (e.g., `Geist` + `Geist Mono` for specs/SKUs) paired with a verified Arabic webfont (**`IBM Plex Sans Arabic`** or **`Readex Pro`** / **`Cairo`**) supporting full Arabic shaping, weights 400–700, and balanced x-height. |
| **B11 Tagline Reveal in Arabic** | Splitting text per-letter breaks Arabic cursive ligatures; LTR reveal reads backward in RTL. | Split strictly on **word boundaries** (`whitespace`) and animate in **logical reading order** (Right-to-Left in Arabic, Left-to-Right in English), respecting `prefers-reduced-motion`. |
| **Hero Gradient Text (B5)** | Specifies fixed "left-to-right" text gradient. | Use logical CSS direction (`to inline-end`) so the bright start aligns with the reading start in both LTR and RTL. |
| **SaaS vs. E-Commerce Structure** | `landing-page-design` Part A assumes a single-CTA SaaS funnel ("Start free trial", 6–12 FAQ). | Keep Part A's conversion discipline (clear value prop above the fold, proof beside claims, risk reversal = warranty/returns/fast shipping), adapted to multi-category e-commerce navigation and PDP conversion. |
| **Appearance / Dark Mode** | `apple-design-skill` discourages in-app theme toggles on native OSes; web users often benefit from a decisive brand polarity. | Choose one cohesive primary visual polarity (per selected Visual Direction below), or support `prefers-color-scheme` with semantic tokens and darkened image backdrops in dark mode. |

---

## 2. Arabic Typography & RTL Strategy
1. **Verified Arabic Glyph & Shaping Rules:**
   - Never use `Inter`, `Roboto`, `Arial`, `Open Sans`, or `Helvetica`.
   - Selected Arabic face (`IBM Plex Sans Arabic` recommended primary candidate) must be verified via `next/font/google` or self-hosted `woff2` subsets for full Arabic (`U+0600–U+06FF`), connected initial/medial/final forms, tatweel/punctuation, and Western/Eastern numerals.
   - **Never apply `letter-spacing` (`tracking`) > 0 to Arabic text** (breaks cursive letter connections), and **never use italic styles** (`font-style: normal` enforced globally).
   - **Visual Script Balance (`right-to-left.md`):** Because Arabic lacks uppercase, scale Arabic UI labels/buttons +1px–2px or adjust optical line-height when paired inline with English model names (e.g., "ANC 45dB", "USB-C 100W") using `dir="auto"` / `<bdi>` tags around Latin model numbers.
2. **True RTL Engineering:**
   - All spacing, borders, positioning, and gradients use CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`).
   - Directional icons (arrows, chevrons, back buttons, slider fills) mirror in RTL; product photos, brand logos, clocks, and checkmarks **never flip**.
   - Numerals inside prices, SKUs, and phone numbers keep left-to-right digit order (`dir="ltr"` inline isolation inside RTL sentences).

---

## 3. Shared Design System Rules (Invariant Across All 3 Directions)
- **Type Scale:** Strict Tailwind steps (`12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72 px`) mapped to named styles (`heading-1`..`caption-5`). Body default `>= 16px` (`text-base`) on web/mobile for comfortable Arabic & Latin legibility.
- **Spacing Scale:** Strictly `[0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96] px`.
- **Radius & Nesting:** Tailwind radii only (`0, 4, 8, 12, 16, 24, full`), strictly enforcing `inner radius = outer radius - gap` when gap `< 32px`.
- **Borders & Layering:** Full perimeter borders only (never single-side card borders; dividers use 1px rules). Translucent glass (`backdrop-blur`) reserved strictly for the floating header, mobile nav sheet, and cart/search overlays—never on product cards.
- **Touch & Focus:** Minimum `44×44px` interactive tap targets on mobile; visible 2px focus ring (`>= 3:1` contrast); complete Hover, Active (`scale(0.98)`), Focus, Loading (skeletons), Empty, and Error states.
- **Motion:** Weighted `cubic-bezier(0.22, 1, 0.36, 1)`, `300ms` color/opacity, `500ms` transforms, GPU-composited (`transform`/`opacity` only), full `prefers-reduced-motion` fallback.

---

## 4. Three Proposed Visual Directions (For Review & Selection)

*(All three deliberately avoid Apple cloning and the three overused AI aesthetics flagged in `apple-design-skill`: warm-cream+terracotta+serif, near-black+acid-green, and zero-radius broadsheet.)*

### Direction 1 — "Precision Atelier" (Light-First Hardware Gallery)
- **Visual Identity & Mood:** Tactile industrial engineering inspired by precision audio instruments and industrial design studios—calm, confident, and daylight-bright.
- **Color Palette:**
  - Canvas `#FAFAFA` · Card Surface `#F3F2EE` (warm alabaster) · Elevated Panel `#FFFFFF` · Hairline Border `#E4E2DC`
  - Primary Ink `#111110` · Secondary Ink `#575652`
  - Single Accent (`<80%` sat): **Anodized Cobalt** `#1E4E8C` (hover `#163B6B`, passes >7:1 with white CTA text)
- **Typography Approach:** `Geist` (Latin) + `IBM Plex Sans Arabic` (Arabic), paired with `Geist Mono` exclusively for technical metrics (`100W`, `20,000mAh`, `ANC`, SKU).
- **Product Presentation:** Clean studio photography on `#EFECE6` pedestals, subtle colorway swatch dots, 2-line spec summary, and quick-compatibility pill (e.g., `MagSafe`, `USB-C`) without clutter or fake discount badges.
- **Homepage Composition:** Asymmetric 60/40 architectural hero (product hardware spotlight + single CTA) → Quick Category Rail → Curated Ecosystem Bento (Audio / Power / Creator Studio) → Spec-led Best Sellers → Mandatory B11 Tagline Reveal on warm stone → Phone "Coming Soon" teaser card.
- **Navigation Concept:** Floating frosted light pill bar centered off the top edge (`rgba(250,250,250,0.82)` + blur) with expandable single-row category drawer and clean command search.
- **How It Differs from Generic E-Commerce:** Zero carousel clutter, zero loud red sale ribbons; reads like an architectural hardware catalog.
- **Strengths / Weaknesses:** (+) Exceptional Arabic legibility, dark/metallic accessories pop cleanly, effortless trust. (-) Demands consistent, clean product imagery; less "nocturnal studio" vibe for LED/creator lighting products.

### Direction 2 — "Studio Nocturne" (Dark-First Audio & Creator Lab)
- **Visual Identity & Mood:** Precision pro-audio and content-creation studio aesthetic—moody, focused, and hardware-forward without gamer/neon clichés.
- **Color Palette (strictly within `ai-design-skills` dark hex tokens):**
  - Canvas `#000000` · Primary Surface `#181818` · Elevated Card `#1F1F1F` · Hover Surface `#272727` · Border `#313131`
  - Primary Ink `#F5F5F4` · Secondary Ink `#A3A3A0`
  - Single Accent (`<80%` sat): **Champagne Titanium / Warm Brass** `#C59B5F` (or muted **Steel Blue** `#4A7BB7`) for primary action & active indicator, paired with high-contrast dark/light button text.
- **Typography Approach:** `Manrope` (Latin) + `IBM Plex Sans Arabic` (Arabic), with crisp `tabular-nums` pricing and inline-start-to-end subtle metallic hero heading gradient (`#FFFFFF → #9B9B9B`).
- **Product Presentation:** Hardware photography blended seamlessly on `#181818` / `#1F1F1F` cards with full 1px `#313131` borders (any light product photos softened/masked per `dark-mode.md` so no bright white rectangles glow). Interactive finish switcher and acoustic/wattage metadata row.
- **Homepage Composition:** Full-bleed dark editorial hero → "Creator Studio Rig" interactive category spotlight (Mics, Lighting, Tripods, Power) → Asymmetric 2+1 Featured Gear Grid → Daily Carry Utility Strip (Chargers, Cables, Cases) → B11 Tagline Reveal (muted 30% text illuminating word-by-word to crisp `#F5F5F4`) → Vault-style "Phones Coming Soon" waitlist section.
- **Navigation Concept:** Floating dark frosted capsule (`rgba(24,24,24,0.78)` + `blur(24px)`) grouping navigation cleanly into *Audio & Wearables*, *Power & Protection*, *Creator Gear*, and *Coming Soon*.
- **How It Differs from Generic E-Commerce:** Positions phone accessories and creator microphones as pro studio instruments rather than disposable commodities.
- **Strengths / Weaknesses:** (+) Highest visual drama for earbuds, smartwatches, and LED studio gear; unmistakable premium mood. (-) High contrast discipline needed for small Arabic metadata; requires dark-background-compatible or transparent PNG/WebP product shots.

### Direction 3 — "Kinetic Modular" (Setup & Compatibility Bento System)
- **Visual Identity & Mood:** Contemporary utilitarian hardware store built around *how devices and accessories pair into complete setups*—structured, crisp, and conversion-driven.
- **Color Palette:**
  - Canvas `#F4F6F8` (cool mineral slate) · Surface `#FFFFFF` · Focal Dark Band `#181818` (for Creator Gear & Coming Soon contrast bands) · Border `#DFE3E8`
  - Primary Ink `#121417` · Secondary Ink `#525866`
  - Single Accent (`<80%` sat): **Deep Mineral Teal** `#0F766E` (hover `#115E59`)
- **Typography Approach:** `Poppins` or `Geist` (Latin, capped at SemiBold) + `Cairo` or `IBM Plex Sans Arabic` (Arabic), strong hierarchy between setup titles (`Title 1–3`) and technical spec captions (`Caption 1–4`).
- **Product Presentation:** Modular bento cards showing **Device Compatibility Tags** (`iPhone`, `USB-C`, `MagSafe`, `WatchOS`), live variant pills, and an optional "Add to Setup" quick-add action that updates the persistent cart badge immediately.
- **Homepage Composition:** Focused compact hero with dual-intent setup entry ("Everyday Carry" vs. "Creator Rig") → Asymmetric Category Bento Grid (Earbuds & Smartwatches featured large; Chargers/Cables/Cases compact) → Dark Contrast Band for Content Creation Equipment → "Complete Your Kit" cross-sell row → B11 Tagline Reveal → Coming Soon Waitlist Band.
- **Navigation Concept:** Floating translucent top bar + persistent horizontal scrollable Category & Compatibility Pill Bar on catalog pages + thumb-reachable mobile bottom action bar on PDP/Catalog.
- **How It Differs from Generic E-Commerce:** Organizes shopping around real user compatibility and kits (e.g., Mic + Tripod + Power Bank) rather than disconnected SKU rows.
- **Strengths / Weaknesses:** (+) Strongest cross-category conversion and average order value; scales cleanly to large SKU counts. (-) Bento layouts require strict alignment and nested-radius math to avoid feeling busy on 390px screens.

---

## 5. Phase 2 Verification & Token Decisions (Verified on Actual Codebase)

### A. Verified Font Behavior (`next/font/google` + Compiled CSS)
- **Arabic (`IBM Plex Sans Arabic`):** Verified in compiled `.next/static/chunks/*.css` (`@font-face`) and self-hosted `.woff2` assets. Weights `400`, `500`, `600`, `700` (`style: normal`) are bundled with Arabic unicode ranges (`U+6??`, `U+750-77F`, `U+870-8FF`, `U+FB50-FDFF`, `U+FE70-FEFC`, `U+200C-200E`, Arabic punctuation `U+204F`, `U+2E41`).
- **Dual-Script Separation Fix:** `IBM_Plex_Sans_Arabic` in `src/app/[locale]/layout.tsx` is scoped to `subsets: ["arabic"]` only (previously `["arabic", "latin"]` caused IBM Plex to intercept Basic Latin `U+??` before `Geist`). English (`:lang(en)`) prioritizes `--font-sans` (`Geist`), while Arabic (`:lang(ar)`) prioritizes `--font-arabic` (`IBM Plex Sans Arabic`) and falls through to `Geist` for inline Latin specs/numbers.
- **Arabic Line-Height & Tracking:** `letter-spacing: 0` and `font-style: normal` are enforced for `:lang(ar)`. Display/Heading classes (`text-display-1/2`, `text-heading-1/2`) use `line-height: 1.22–1.28` in Arabic to prevent ascender/descender collisions, and `.text-label`/`.text-caption` use `line-height: 1.55`.

### B. Final Kinetic Modular Token Decisions & WCAG AA Contrast Audit
Verified contrast ratios computed from `src/styles/tokens.css`:
- **Light Surfaces:** Canvas `#F4F6F8`, Card `#FFFFFF`, Structural Border `#DFE3E8`, Interactive Input Border `#767D8A` (`3.82:1` on canvas, `4.14:1` on white — passes WCAG 1.4.11 ≥ 3:1).
- **Light Ink & Accent:** Primary `#121417` (`17.03:1` canvas), Secondary `#525866` (`6.58:1` canvas), Muted `#646B78` (refined from `#8B919D` to reach `4.95:1` on canvas and `5.36:1` on white), Accent `#0F766E` (`5.05:1` on canvas, `5.47:1` on white, `5.47:1` with `#FFFFFF` CTA text), Accent Hover `#115E59` (`7.58:1`).
- **Semantic States (refined for WCAG AA ≥ 4.5:1):** Error `#B91C1C` (`6.47:1` white, `5.91:1` on `#FEF2F2`), Success `#047857` (`5.48:1` white), Warning `#B45309` (`5.02:1` white).
- **Dark Creator Band (`#181818`):** Elevated `#1F1F1F`, Hover `#272727`, Border `#313131`, Primary `#F5F5F4` (`16.28:1`), Secondary `#A3A3A0` (`7.02:1`), Dark-Band Accent `#2DD4BF` (`9.54:1` on `#181818` — replaces `#0F766E` for text/links on dark surfaces).

### C. Recommendations (Deferred to Phase 3+)
- Visual browser verification of Arabic ligatures, `390px`/`768px`/`1440px` layouts, and `44×44px` tap targets will be executed in Phase 3/4 once actual UI primitives and homepage sections are built.
