> **ملاحظة 2026-12-08:** أُزيل نظام الـ Demo (حساب تجريبي + كوبون ONE003 + adapters) من شجرة العمل الحالية؛ لم يُعَد كتابة تاريخ Git. هذا الملف سجل تاريخي، وأوصاف الـ Demo فيه لم تعد تصف المتجر الحالي.
>
> # Backend Integration Map

The current UI is coupled to typed interfaces and Demo adapters rather than hypothetical endpoints. There is deliberately no Backend adapter implementation and no fake API route.

| Capability | Current boundary | Demo behavior | Future connection |
|---|---|---|---|
| Authentication / session | `DemoLoginState`; `signInDemoAction`; `demo-session.server.ts` | Development-only phone/password check and signed cookie | Replace the Demo action with the approved Auth.js/Better Auth or app-owned server service; preserve the login form contract. Add verified email/phone and OAuth callbacks only after provider selection. |
| Profile | `DemoAccountAdapterContract.getProfile()` in `src/features/account/contracts.ts` | Sample localized profile | Server-side `GET /me`; profile/address DTOs chosen with the eventual schema. |
| Points | `DemoAccountAdapterContract.getPoints()` | Sample balances and immutable-looking activity display | Server-side `GET /me/points` and paginated ledger; balance derived from append-only ledger. No client balance writes. |
| Wallet | `DemoAccountAdapterContract.getWallet()` | Sample EGP balance and transactions | Server-side `GET /me/wallet`; wallet totals derived from ledger. No client credit/debit or transfer endpoint. |
| Coupon | `CommerceAdapterContract.validateCoupon()` in `src/features/commerce/contracts.ts` | `ONE003` 10% preview quote | Authenticated/guest-safe server validation against approved promotion rules and current server catalog. Treat all client quote values as untrusted. |
| Cart validation | Commerce adapter boundary | Existing cart store sanitizes against local catalog; Demo coupon uses current cart lines | Server re-reads current prices, variants, stock, limits and coupon rules. |
| Order creation | Existing `PendingOrder` browser-session flow and order functions | Saves a preview to sessionStorage; computes no persistent order; manual WhatsApp handoff | Route Handler validates customer input, catalog, stock, coupon and totals transactionally, persists order first, then returns a WhatsApp handoff URL/summary. |
| WhatsApp handoff | `getOrderWhatsAppUrl` / existing order success UI | User-initiated pre-filled message; explicitly marked Demo | Generate only after persisted order response. Never interpret opening WhatsApp as delivery confirmation. |

## Files expected to change at backend phase

1. Add a server-only Backend adapter alongside `src/features/account/services/demo-account-adapter.ts` and the commerce Demo adapter. Select the provider via a server-only composition module, never from a client-visible flag.
2. Replace action implementations in `demo-auth-actions.ts` and the order/coupon service boundary with server actions or Route Handler calls based on the approved architecture. The current demo-only action must not be exposed in production.
3. Keep view contracts in the feature `contracts.ts` files, expanding them only for approved server response fields and error cases.
4. Keep the UI in `src/features/account/*`, `src/features/commerce/coupon-field.tsx`, cart, checkout and order review components. UI must show server-calculated totals and handle stale quote/stock conflicts.
5. Add database schema/migrations, authorization, idempotency, ledger writes and audit logging only after the approved database/Auth/ORM and operations plan.

Detailed request/response examples are conceptual in [backend API contracts](backend-api-contracts.md). They do not indicate live endpoints.
