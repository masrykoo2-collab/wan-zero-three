# One Zero Three — Customer Account Center Design Report

## Project context

- The project uses Next.js 16.4.6, React 19.3, and TypeScript 5.
- Localized routes are under `src/app/[locale]`.
- The existing account implementation is a Phase 2 placeholder in `src/features/account/account-client.tsx`; there is no production sign-in flow to connect to.
- This deliverable is an independent HTML prototype. It does not modify the application, routes, dependencies, or services.

## Project files reviewed

- `src/features/account/account-client.tsx` — current account placeholder.
- `src/styles/tokens.css` — canvas, card, border, teal, ink, radius, shadow, and motion tokens.
- `src/features/home/components/home-header/home-header.tsx` and `src/features/home/components/bottom-navigation/` — current navigation patterns.
- `src/shared/ui/product-card.tsx` and `src/lib/commerce/data/products.ts` — existing product card presentation and demo catalog data.
- `src/app/[locale]` — localized route structure.

## AI design skills

- **Apple Design** was reviewed and applied for legible hierarchy, accessible controls, and clear feedback.
- **Landing Page Design** was reviewed and applied for responsive composition, visible states, focus/error handling, and reduced-motion behavior.
- **Figma Designer** is available in the workspace, but was not used: this task delivers a standalone HTML preview and no Figma document was supplied or required.

## Design direction

The prototype follows a Kinetic Modular direction: a clear account dashboard built from compact modules, with the existing project palette and rounded card language. The palette uses the existing canvas `#F4F6F8`, white cards, border `#DFE3E8`, teal `#0F766E`, and ink `#121417`, with the project's 8/12/16/24 px radius family. The presentation stays calm and commerce-oriented, with a stronger dark account mark and restrained status colors.

The prototype is self-contained and works from a local file. It uses a system Arabic-capable Tahoma/Segoe UI font stack to avoid external font requests; the running application itself loads IBM Plex Sans Arabic and Geist through Next.js. Inline SVG line icons are used in the standalone file to match the project's simple icon style without requiring a runtime package.

## Preview deliverables

- [Standalone HTML preview](./customer-account-preview.html)
- [This design report](./customer-account-design-report.md)

The preview supports Arabic RTL and English LTR, and preview controls for desktop, tablet, and mobile widths. It includes sign-in and demo OTP screens, account overview, current and past orders, order details, wishlist and empty state, address add/edit/default/delete flows, points and empty history, account settings, confirmation dialogs, and feedback toasts. Product imagery points to existing local project assets; product names and prices are synthetic demonstration data and are identified as demo content in the preview.

## Demo behavior and production boundary

- Sign-in validates a locally entered phone number for Egypt (`+20`), UAE (`+971`), or Saudi Arabia (`+966`). No phone data is transmitted or persisted.
- OTP is explicitly a demonstration screen: the preview does not send or verify a code. Its action opens the demo account view.
- WhatsApp verification is marked as a future capability and has no live action.
- Orders, saved items, addresses, loyalty points, settings, and logout are browser-only demo state. They are not connected to a backend or real customer records.
- Before production integration, the project needs decisions on its authentication provider, OTP delivery/expiry and retry limits, secure session handling, real order and address APIs, and loyalty rules. Any WhatsApp provider credentials must remain server-side.

## Verification

- Opened the standalone HTML in headless Chrome using the local Chrome installation.
- Checked responsive rendering at 390 px, 768 px, and 1440 px viewport widths. The mobile navigation is within the viewport at 390 and 768 px; it is hidden at 1440 px. No horizontal overflow was reported at those widths.
- The previous visual inspection covered the RTL sign-in screen at desktop width and confirmed the signed-out layout hides account navigation.
- This pass checked the standalone preview only. No application build or production authentication test was run, because the application was intentionally left untouched and no live authentication exists.

## Files changed and scope

Created only the two requested files under `design-preview/customer-account/`. No app source, route, data, image, dependency, or backend file was modified. The prototype remains pending user review and is not wired into the running site.
