# One Zero Three — Project Plan & Roadmap

## 1. Methodology & Approval Gates
Development follows a strict gated workflow inside Antigravity before migrating the verified codebase to VS Code. **No application code is written or dependencies installed until the relevant gates are approved.**

| Gate | Focus | Status |
|---|---|---|
| **Gate 1** | Project Understanding & Discovery | **Pending Review** (Current deliverable) |
| **Gate 2** | Requirements & Scope Confirmation | Pending answers to open questions |
| **Gate 3** | Technical Architecture & Commerce Backend | Pending WooCommerce vs. alternatives decision |
| **Gate 4** | File Structure & Content Model | Pending Gate 3 |
| **Gate 5** | UI/UX Strategy, Design System & Visual Direction | Pending selection of 1 of 3 directions |
| **Gate 6** | Security & Testing Strategy | Pending review |
| **Gate 7** | Final Implementation Plan Approval | Pending task breakdown approval |
| **Gate 8** | Incremental Implementation & QA Verification | Locked until Gates 1–7 pass |
| **Gate 9** | Deployment Preparation & Handoff to VS Code | Locked until Gate 8 QA passes |

## 2. Skill Setup Preparation (Pre-Implementation)
Inspection confirmed neither mandatory skill is currently installed in `.agents/skills/` or global Antigravity directories. Once approved:
1. Install `apple-design-skill` locally in `.agents/skills/apple-design` (`git clone https://github.com/dickwu/apple-design-skill.git .agents/skills/apple-design`), preserving all reference files without altering unrelated configs.
2. Install `ai-design-skills` (`landing-page-design`) locally in `.agents/skills/landing-page-design` (via `npx skills add elayadesign/ai-design-skills --skill landing-page-design -a antigravity -y` or manual copy into `.agents/skills/`).
3. Add project-specific rule reconciliation (Arabic typography, RTL, e-commerce adaptations) in workspace rules so both skills operate harmoniously.

## 3. Phased Delivery Roadmap
### Phase A — Foundation & Alignment (Current)
- Complete discovery, commerce backend decision, language/RTL confirmation, and visual direction selection.
- Freeze `design-system.md` tokens (colors, type scale, spacing, radii, RTL rules) and `implementation-plan.md`.

### Phase B — Project Initialization & Design System Core
- Initialize repository tooling (Next.js, TypeScript, Tailwind CSS, linting, formatting, testing harness).
- Configure bilingual/RTL font loading, CSS design tokens, semantic surface/text variables, icon library, and base UI primitives (buttons, inputs, badges, drawers, skeletons) with full interaction states.

### Phase C — Commerce Data Layer & Catalog Experience
- Integrate chosen commerce backend (or typed mock/adapter layer ready for WooCommerce/API swap).
- Build Navigation shell, Mega-menu / Mobile Sheet, Global Search, Category Pages, Filtering, and Product Cards.

### Phase D — Product Detail, Cart, Checkout & Coming Soon
- Build Product Detail Page (gallery, variant/colorway swatches, compatibility & spec tables, add-to-cart feedback).
- Build Slide-over Cart Drawer, Checkout Flow, Order Confirmation, Order Tracking Lookup, and Mobile Phones Coming Soon waitlist page.

### Phase E — Hardening, QA, & Handoff
- Execute full QA checklist: TypeScript/lint/build, functional & E2E flows, 390px/768px/1440px responsive sweeps, RTL & Arabic shaping audit, WCAG AA contrast & keyboard navigation, Lighthouse performance & SEO, and OWASP security verification.
- Clean repository, finalize `README.md`, and hand over for VS Code transition and deployment.

## 4. Key Risks & Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| **Missing Commerce Backend Details** | Rework on API adapters, cart state, and checkout | Decide backend in Gate 3; isolate commerce behind a typed adapter interface |
| **Latin-Only Skill Fonts** | Broken/fallback Arabic typography | Override `ai-design-skills` font list with verified Arabic+Latin font pairing before coding |
| **Missing Brand Assets / Product Photos** | Generic look or broken aspect ratios | Define strict asset specs & fallback studio frames in `content-model.md` |
| **Client-Side Checkout Tampering** | Price/total manipulation | Enforce server-side price/total calculation and payment webhook verification |
| **RTL Layout Defects** | Broken carousels, icons, or gradients in Arabic | Use CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`, `text-start`) from day one |
