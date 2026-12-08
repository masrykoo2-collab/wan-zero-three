> **ملاحظة 2026-12-08:** نظام الـ Demo (حساب تجريبي + كوبون ONE003) أُلغي بالكامل — اختبارات الـ Demo المذكورة هنا حُذفت، وأعداد الاختبارات في هذا التقرير لم تعد سارية.
>
> # Testing Report

## Automated checks

| Check | Result |
|---|---|
| `npm run typecheck` | Passed after implementation changes. |
| `npm run lint` | Passed with no warnings after cleanup. |
| `npm run test` | Passed: 8 test files, 38 tests. Includes Demo coupon cases and Demo WhatsApp warning/discount assertions. |
| `npm run build` | Passed with Next.js 16.4.6 and all localized account routes generated. |
| `npm run test:e2e -- --project=mobile-ar e2e/account-commerce.spec.ts` | Could not execute: local Playwright WebKit browser binary is missing. |
| `npm run test:e2e -- --project=desktop-ar e2e/account-commerce.spec.ts` | Could not execute: local Playwright Chromium headless-shell binary is missing. No browser binaries or packages were downloaded. |

## Live local browser checks

Observed at `http://localhost:3000` using the local development browser:

- Invalid Demo credentials showed a clear error; correct owner-provided credentials created a signed development session and showed the account's signed-in state and sign-out control.
- Sign-out invalidated the session; visiting the points page while signed out showed the sign-in gate. Registration and recovery forms clearly stated that they did not create an account or send verification messages.
- Points page showed 1,250 total, 1,150 available, 100 pending and five sample ledger entries. Wallet showed EGP 684.50, EGP 800 credits, EGP 115.50 debits, and three sample transactions.
- Cart test with a real in-stock sample catalog product: invalid code rejected; `ONE003` applied a 389 EGP demo discount to a 3,890 EGP product, resulting in 3,501 EGP; removal restored 3,890 EGP; deleting the final item displayed the empty-cart state.
- Arabic pages reported `dir=rtl`; English wallet page reported `dir=ltr`. Visual review was made at a 390×844 browser viewport. No horizontal overflow was detected (`scrollWidth=390`).
- Completed a local checkout with a sample product and `ONE003`; order review showed the 389 EGP discount and explicitly stated that it was not saved on a server or confirmed. No WhatsApp message was sent.

## Remaining test limits

- Automated browser suite still needs Playwright browser binaries installed in a separately approved environment. No dependency was added by this implementation.
- WhatsApp navigation was not activated or submitted to an external recipient. The local order preview is sessionStorage-only and clearly labelled Demo.
- No production service, real OTP/email, OAuth, persistence, or financial operation was tested or enabled.
