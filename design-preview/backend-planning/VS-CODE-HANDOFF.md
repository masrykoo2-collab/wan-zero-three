# One Zero Three — VS Code Handoff & Backend Readiness

**Audit date:** 2 December 2026  
**Purpose:** Prepare for opening this repository in VS Code and continue with Codex. This is an audit and handoff only; it does not authorize Backend implementation.

## 1. Project state

- Repository root: the project directory containing `package.json`, `AGENTS.md`, `src/`, and `design-preview/`.
- Git branch observed: `main`.
- Runtime: Next.js `16.4.6`, React/React DOM `19.3.0`, TypeScript `5.9.3`, next-intl `4.16.2`, Tailwind CSS `4.3.3`.
- Current local Node/npm: Node `v26.12.1`, npm `11.20.0`. Next 16.4.6 declares Node `>=20.9.0`. The repository does not pin a Node version or `packageManager` field.
- Package manager: npm, evidenced by npm scripts and the sole `package-lock.json` (lockfile v3). Use the lockfile when setting up another machine.
- Installed dependencies: `npm ls --depth=0` completed successfully with the direct dependencies in `package.json` present. No package install was run during this audit.
- VS Code integration: no `.vscode/` workspace configuration or required editor extension was found. VS Code's built-in TypeScript support and the repository's npm CLI tools are sufficient; ESLint editor integration is optional.

## 2. Repository layout

| Path | Responsibility |
|---|---|
| `src/app/[locale]/` | Next.js App Router pages, locale layout and route segments |
| `src/features/` | Home, categories, products, cart, checkout, order, account, offers and dashboard features |
| `src/shared/` | Reusable UI components |
| `src/store/cart.tsx` | Cart context, catalog sanitization and browser cart persistence |
| `src/lib/commerce/` | Local catalog, prices, formatting, order-request helpers and WhatsApp URL construction |
| `src/lib/i18n/`, `src/messages/` | next-intl routing, request config, navigation and Arabic/English messages |
| `src/styles/tokens.css` | Design tokens |
| `public/` | Static storefront images and assets |
| `e2e/`, `src/**/__tests__/` | Playwright and Vitest tests |
| `design-preview/backend-planning/` | Prior architecture, infrastructure, approval decisions and this handoff |

The root uses `eslint.config.mjs` (ESLint flat config) and strict `tsconfig.json`. next-intl is wired by `next.config.ts` to `src/lib/i18n/request.ts`; `src/proxy.ts` provides locale middleware. Arabic is the default, unprefixed locale; English uses `/en`. Locale detection is disabled so `/` remains Arabic.

## 3. Setup and operation from VS Code

Open the repository root folder in VS Code, then use its integrated terminal:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000` for Arabic or `http://localhost:3000/en` for English. The observed local site returned HTTP 200. Use the following scripts for checks:

```sh
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
npm run start
```

`npm run build` writes to `.next`, which is also the active development output directory. Do not run it over an active dev server without first coordinating an isolated output or stopping that server. Playwright package files are installed, but the matching browser executables were absent in the last E2E attempt; browser downloads have not been performed.

There is no repository-specific `.vscode` setup or absolute filesystem path in the npm scripts. `next.config.ts` includes a development-only `allowedDevOrigins` entry for `192.168.1.7`; it does not prevent ordinary `localhost` development, but a different LAN address may need owner-approved adjustment if `npm run dev:lan` is used. `npm run dev:lan` binds `0.0.0.0` and should only be used when network access is intended.

### Environment files

- `.env.example` lists `NEXT_PUBLIC_WHATSAPP_NUMBER` and `NEXT_PUBLIC_SITE_URL`; both are optional for local page browsing. The WhatsApp number must be a real, owner-approved business value before customer handoff is enabled.
- `.env.local` exists on the audited machine and is ignored by Git. Its values were not read or printed. It contains local Demo configuration, not a portable checkout artifact.
- Demo auth can read `DEMO_ACCOUNT_ENABLED`, `DEMO_ACCOUNT_PHONE`, `DEMO_ACCOUNT_PASSWORD_HASH`, and `DEMO_SESSION_SECRET`. A clean checkout will not contain `.env.local`; the demo login therefore requires separately provisioned local hashed configuration. Never copy its secrets into Git, `NEXT_PUBLIC_*`, client code, or this handoff document.
- Never commit real customer/business contact values or credentials. Keep `.env.example` placeholders non-secret.

## 4. Current application capabilities (verified in code and prior local browser review)

### Authentication

- The only working sign-in is a local Demo account enabled only when `NODE_ENV=development` and `DEMO_ACCOUNT_ENABLED=true`.
- A Next.js Server Action verifies the configured phone and a scrypt password hash. It sets an HMAC-signed, HttpOnly, SameSite=Lax, eight-hour cookie. Session reads are server-side and points/wallet routes gate on that Demo session.
- Sign-out clears the Demo cookie. The owner-provided test credentials are intentionally omitted from this document; see the local Demo credential instructions only when authorized to use them.
- Registration, password recovery, email sign-in, Google OAuth and Facebook OAuth are visual previews/notices only. They do not create accounts, send mail/SMS/OTP, or contact identity providers. This is not production authentication.

### Points and Wallet

- `DemoAccountAdapterContract` and the Demo account adapter return fixed sample points and wallet views through typed interfaces.
- Points transactions and the EGP wallet ledger shown in UI are hard-coded Demo fixtures. No database, ledger, append-only record, conversion, expiry, redemption, credit, debit, cash-out, transfer, or refund operation exists.
- All balances must be treated as illustrative display data. No production balance or transaction can be established from the browser.

### Coupons

- `CommerceAdapterContract` has a local Demo implementation for `ONE003` at 10% of current cart merchandise subtotal. Cart/checkout display and calculate that preview locally; shipping is excluded and the prior shipping rule remains.
- The rule is not a commercial policy, has no authoritative server quote, usage record, expiry or idempotency protection, and must not be used as a production discount.

### Orders and WhatsApp

- Product/cart source of truth is currently local project data; cart items persist in `localStorage` and are sanitized against that catalog.
- Checkout validates browser form input and stores `PendingOrder` in tab-scoped `sessionStorage`. There is no server-side order record, persistent order status, inventory reservation, or server recalculation.
- The WhatsApp composer URL is constructed only if `NEXT_PUBLIC_WHATSAPP_NUMBER` is configured and is opened only after the user chooses the button. Opening WhatsApp is not proof of send or receipt. The latest Demo order preview is visibly labelled and is not a confirmed order.

## 5. Services and integration boundaries

- Auth contract/state and demo actions: `src/features/account/contracts.ts`, `src/features/account/services/demo-auth-actions.ts`, and `demo-session.server.ts`.
- Sample profile/points/wallet adapter: `src/features/account/services/demo-account-adapter.ts`.
- Coupon boundary and Demo commerce adapter: `src/features/commerce/contracts.ts` and `src/features/commerce/services/demo-commerce-adapter.ts`.
- Cart UI/state: `src/store/cart.tsx` and `src/features/cart/cart-client.tsx`.
- Checkout and order/WhatsApp: `src/features/checkout/checkout-client.tsx`, `src/lib/commerce/orders.ts`, and `src/features/order/order-success-client.tsx`.
- Future API request/response shapes are conceptual documentation only in `implementation-ready/backend-api-contracts.md`. There are no Route Handlers or operational Backend APIs in the current code.

Real Backend is needed for user/account persistence, verified contact flows and sessions, OAuth, authoritative prices/stock and cart revalidation, durable orders before WhatsApp handoff, points rules and append-only ledger, wallet ledger/refunds, coupon eligibility/redemption/idempotency, staff/admin authorization, audit logs, database transactions, rate limiting, backups and recovery.

## 6. Architecture and owner approval state

`final-approval/final-architecture-decision.md` recommends Option B: Next.js App Router Route Handlers + standalone PostgreSQL + application-side auth, with self-hosting and private DB networking. However, the document itself says **owner approval required**, and all D-01 through D-16 rows in `final-approval/owner-decision-register.md` remain pending. Therefore no architecture/provider/auth/ORM/hosting recommendation is recorded here as finally approved.

Still pending include:

- architecture and database/auth/ORM choice; hosting provider/region, topology and budget;
- email/SMS vendors, OAuth provider credentials and operating owner;
- backup plan and final RPO/RTO;
- server-authoritative product, price and stock source; order state/status authority;
- points eligibility, earn/reversal formula, conversion and expiry;
- wallet scope/refund behavior, staff/admin roles and financial permissions;
- customer-data retention, export and deletion requirements.

Consult `final-approval/owner-decision-register.md` for the full numbered register. Do not make commercial choices or start Backend implementation based on recommendations alone.

## 7. Recommended next stages (not started)

1. In VS Code, review the actual dirty/untracked Git state and identify which existing workspace changes belong to the owner; do not reset, clean or overwrite anything.
2. Review this handoff, `final-approval/` and all `implementation-ready/` documents; resolve/approve architecture and the necessary owner decisions.
3. After a separate implementation authorization, finalize API/domain contracts and authoritative catalog/order lifecycle, then select PostgreSQL/Auth/ORM and define migration/security/recovery strategy.
4. Implement server-side auth/profile and order persistence first, with access control, transactions, idempotency and tests; preserve current UI adapters behind the contracts.
5. Implement coupon enforcement and points ledger, then wallet ledger/reversal behavior only after their policies are approved.
6. Add operational deployment, monitoring, backup/restore drills and a production release gate.

## 8. First suggested task after handoff

Open the repository root in VS Code and ask Codex to review `AGENTS.md`, this file and the numbered owner register, then produce a decision checklist for the owner. Do not start coding Backend until the pending decisions and an implementation task are explicitly approved. For normal UI work, first review the existing worktree, then run the local lint and TypeScript commands without overwriting `.next`.

## 9. Git and audit notes

At the time of this audit, `git status --short --branch` reported branch `main` and a large set of modified, deleted and untracked files across project configuration, `src/`, `public/`, `design-preview/`, test outputs and prototypes. The working tree is **not clean**. Some of these changes may predate this handoff; this audit cannot attribute ownership from Git status alone. No files were reset, cleaned, deleted, staged or committed by this handoff task. `.env.local` is ignored.

`README.md` is present but contains stale Phase 1 account/WhatsApp descriptions (for example, it describes the account as having no sign-in and does not describe the new Demo pages). It was not modified in this audit; use the current source plus the implementation-ready docs for current behavior.

## Related files

- [Codex project instructions](../../AGENTS.md)
- [Final architecture recommendation](final-approval/final-architecture-decision.md)
- [Owner decision register](final-approval/owner-decision-register.md)
- [Implementation summary](implementation-ready/implementation-summary.md)
- [Backend integration map](implementation-ready/backend-integration-map.md)
- [Conceptual API contracts](implementation-ready/backend-api-contracts.md)
- [Demo setup](implementation-ready/demo-credentials-and-coupon.md)
- [Testing report](implementation-ready/testing-report.md)
