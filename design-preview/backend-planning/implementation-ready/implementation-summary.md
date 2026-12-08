> **ملاحظة 2026-12-08:** أُزيل نظام الـ Demo (حساب تجريبي + كوبون ONE003) من شجرة العمل الحالية؛ لم يُعَد كتابة تاريخ Git. هذا التقرير سجل تاريخي للمرحلة، وأوصاف الـ Demo فيه لم تعد تصف المتجر الحالي.
>
> # Implementation Summary — Account, Points, Wallet and Demo Coupon

This phase adds an interactive, local Demo experience on the existing Next.js App Router storefront. It does not add a production backend, database, API route, auth provider, OAuth credentials, or external messaging service.

## Delivered

- Local Demo sign-in at `/account/login`, preview-only registration and recovery screens, account overview, and gated points and wallet pages. Existing locale routing provides Arabic RTL and English LTR.
- The development-only account is verified in a Server Action using an scrypt password hash from ignored `.env.local`. A signed, HttpOnly, SameSite=Lax cookie carries the eight-hour Demo session. The session is unavailable unless `NODE_ENV=development` and `DEMO_ACCOUNT_ENABLED=true`.
- Points and wallet pages consume typed contracts and a separate Demo account adapter. Sample balances and movements are labelled as Demo. No point conversion, expiry, withdrawal, or transfer is performed.
- Coupon `ONE003` is checked by a separate Demo commerce adapter. It applies one 10% sample discount to the eligible product subtotal. Shipping is excluded; the pre-existing shipping threshold is retained. The cart and checkout show the discount, and it is preserved in the session-scoped order review and WhatsApp message.
- Demo order handoff is explicitly labelled as a preview and is not saved server-side or confirmed. The WhatsApp composer opens only after the customer clicks its existing action.

## Main files

- Account UI and routes: `src/features/account/account-access-client.tsx`, `account-client.tsx`, `account-data-client.tsx`, `account-data-gate.tsx`, and `src/app/[locale]/account/**`.
- Auth boundaries: `src/features/account/services/demo-auth-actions.ts` and `demo-session.server.ts`.
- Contracts and sample service: `src/features/account/contracts.ts`, `services/demo-account-adapter.ts`, `src/features/commerce/contracts.ts`, and `services/demo-commerce-adapter.ts`.
- Coupon and totals: `src/features/commerce/coupon-field.tsx`, `src/store/cart.tsx`, cart and checkout clients, and `src/lib/commerce/orders.ts`.
- Automated checks: `src/features/commerce/__tests__/demo-commerce-adapter.test.ts`, `src/lib/commerce/__tests__/orders.test.ts`, and `e2e/account-commerce.spec.ts`.

## Scope boundary

Signup, recovery, email sign-in, OAuth, wallet and points operations are UI previews only. The coupon and order totals are browser Demo values and must never be accepted as production authority. The future integration points and owner decisions are documented in the companion files in this directory.

See [demo credentials and coupon](demo-credentials-and-coupon.md), [integration map](backend-integration-map.md), [API contracts](backend-api-contracts.md), [owner decisions](remaining-owner-decisions.md), and [test report](testing-report.md).
