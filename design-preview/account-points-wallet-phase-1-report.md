# Account Access + Points + Wallet — Phase 1

## Scope

This phase updates the standalone design preview in `account-access-flow-preview.html`. It does not change production routes, backend services, APIs, database records, checkout, or persistent account data.

## Included in the preview

- The More sheet includes the 103 welcome and sign-in/register actions, wishlist, contact/support, phone, address, and Points entry.
- Points requires a demo sign-in first and then returns to the requested Points view. Login and registration support phone or email layouts, show inline validation, and share the demo Google/Facebook controls.
- Password recovery has phone and email variants. The form validates locally and explains that no message or OTP is sent.
- Points shows clearly marked sample activity and a sample total. The EGP conversion stays unspecified until an approved rate exists.
- Coupon input checks the requested format of three English letters followed by three digits. `ABC123` only demonstrates a format-valid response; `ERR123` demonstrates a rejected response. Neither contacts a server nor awards points.
- Wallet demonstrates empty and positive balance states, sample transactions, and an in-store-only concept. The sample amount is not calculated from the points total and is not a proposed conversion rate.
- WhatsApp OTP and social sign-in remain disconnected. Authentication state exists only in page memory and resets on reload.

## OAuth configuration names for a later integration

No credentials or working OAuth integration are included. Proposed names to configure in the eventual application environment are:

```text
GOOGLE_CLIENT_ID
FACEBOOK_APP_ID
GOOGLE_CLIENT_SECRET  # server-side only
FACEBOOK_APP_SECRET  # server-side only
```

The client ID/app ID may be public identifiers where the provider's flow requires them. Client secrets must only be stored and used server-side; do not put them in HTML, browser JavaScript, or a `NEXT_PUBLIC_*` variable. Provider callback URLs, domains, scopes, and consent text must be confirmed when the real integration is implemented.

## Visual and interaction review

The standalone preview was opened in desktop Chrome and captured at 390, 768, 1440, and 1920 CSS pixels. Browser checks confirmed no horizontal overflow at all four widths. The Points explanation grid renders as one column on mobile, two at 768px, and three at 1440px and 1920px. The 390px flow was manually exercised through More → sign-in → Points → Wallet; coupon format validation and both wallet demo states were checked. Registration, Google/Facebook demo visibility, and switching password recovery between phone and email were also checked. No browser page errors occurred.

Screenshots saved beside this report:

- `phase1-mobile-more-390.png`
- `phase1-mobile-points-390.png`
- `phase1-mobile-wallet-390.png`
- `phase1-mobile-register-390.png`
- `phase1-mobile-reset-390.png`
- `phase1-tablet-points-768.png` and `phase1-tablet-wallet-768.png`
- `phase1-desktop-points-1440.png` and `phase1-desktop-wallet-1440.png`
- `phase1-wide-points-1920.png` and `phase1-wide-wallet-1920.png`

## Design guidance and open decisions

The available `visualize` skill was consulted for semantic controls, readable interaction states, restrained UI chrome, responsive presentation, and reduced-motion handling. The requested Apple Design and Landing Page Design skills were not installed in the searched skill directories, so this work does not claim to have used them. Generic delivery/payment reassurance labels are used in the preview because the exact authorized partner names have not been supplied. The production points conversion rate, coupon verification rules, redemption limits, wallet ledger rules, and identity/OAuth behavior still require product and backend decisions before implementation.

## Files

- Updated `design-preview/account-access-flow-preview.html`.
- Added this Phase 1 report. No production application code or backend files were changed.
