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
- Never commit real customer/business contact values or credentials. Keep `.env.example` placeholders non-secret.

## 4. Current application capabilities (verified in code and prior local browser review)

### Authentication

- There is no sign-in in the current storefront. The local Demo account system was removed from the current working tree on 2026-12-08; Git history was not rewritten. Real authentication arrives with the approved backend (Supabase Auth); see the Phase 2 decisions.
- Registration, password recovery, email sign-in, Google OAuth and Facebook OAuth do not exist yet. They arrive with the backend phase; do not treat any preview screen as production authentication.

### Points and Wallet

- Points and wallet pages were removed with the Demo system on 2026-12-08. No points or wallet data exists in the current storefront. They return with the backend phase, with balances derived from an append-only ledger (see the Phase 2 decisions).

### Coupons

- There is no coupon system in the current storefront. The `ONE003` Demo coupon (10%) was removed entirely on 2026-12-08. Any future coupon needs server-side rules (eligibility, expiry, usage limits, idempotency) — see the owner decisions register.

### Orders and WhatsApp

- Product/cart source of truth is currently local project data; cart items persist in `localStorage` and are sanitized against that catalog.
- Checkout validates browser form input and stores `PendingOrder` in tab-scoped `sessionStorage`. There is no server-side order record, persistent order status, inventory reservation, or server recalculation.
- The WhatsApp composer URL is constructed only if `NEXT_PUBLIC_WHATSAPP_NUMBER` is configured and is opened only after the user chooses the button. Opening WhatsApp is not proof of send or receipt.

## 5. Services and integration boundaries

- Demo account, session, coupon and adapter modules were removed entirely on 2026-12-08; their paths no longer exist.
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
- [Testing report](implementation-ready/testing-report.md)
