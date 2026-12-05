# Backend Dependencies Audit

**Date:** 2 December 2026  
**Scope:** dependency audit and safe setup only; no Backend implementation, migrations, database, environment changes, or application-code changes.

## Executive result

No new npm package was installed in this task. The safe group A is already present in the repository, while every proposed new Backend package is conditional on pending owner or maintainer decisions documented in the planning package. Installing an ORM or Better Auth now would implicitly choose unresolved architecture and identity decisions.

The existing `package.json` and `package-lock.json` were not regenerated or overwritten. They already contained the current project dependency set and pre-existing worktree changes were preserved.

## Planning documents reviewed

- `AGENTS.md`
- `design-preview/backend-planning/VS-CODE-HANDOFF.md`
- All files under `design-preview/backend-planning/final-approval/`
- All current files under `design-preview/backend-planning/implementation-ready/`
- `package.json` and `package-lock.json`

The reviewed approval documents state that D-01 (architecture), D-05 (ORM), and D-06 (authentication) remain pending. The authentication/ORM document explicitly marks Better Auth as conditional and Drizzle versus Prisma as open. The handoff also says Backend implementation is not authorized by those recommendations.

## Existing dependencies

### Runtime dependencies

| Package | Installed version | Current role |
|---|---:|---|
| `next` | 16.4.6 | App Router runtime |
| `react` / `react-dom` | 19.3.0 | UI runtime |
| `next-intl` | 4.16.2 | Arabic/English routing and messages |
| `zod` | 4.6.7 | Input and domain validation foundation |
| `@phosphor-icons/react` | 2.1.10 | Icons |
| `clsx` | 2.1.1 | Class-name composition |
| `motion` | 14.14.0 | UI motion |
| `tailwind-merge` | 3.7.1 | Tailwind class merging |

### Development and testing dependencies

| Package | Installed version | Current role |
|---|---:|---|
| `typescript` | 5.9.3 | Strict TypeScript checks |
| `eslint` / `eslint-config-next` | 9.39.5 / 16.4.6 | Linting |
| `vitest` | 5.1.2 | Unit tests |
| `@testing-library/react` / `@testing-library/jest-dom` | 16.3.3 / 8.0.0 | Component test utilities |
| `jsdom` | 31.0.1 | Test DOM environment |
| `@playwright/test` | 1.65.1 | E2E test runner |
| `@vitejs/plugin-react` | 6.3.0 | Vitest/React integration |
| `@types/node` / `@types/react` / `@types/react-dom` | 24.19.4 / 19.3.3 / 19.3.0 | Type declarations |
| `tailwindcss` / `@tailwindcss/turbopack` | 4.3.3 / 4.3.3 | Styling and Next integration |

These cover the currently requested validation, unit testing, integration-style component testing, E2E test runner, TypeScript, and ESLint foundations. Zod must not be reinstalled.

## Classification

### A. Required now and safe to install

**No new packages.** The safe subset is already installed:

- Validation: `zod` 4.6.7.
- Unit/component/E2E testing: Vitest, Testing Library, jsdom, and Playwright.
- TypeScript and ESLint: already present and aligned with the project.

No PostgreSQL driver, ORM, Better Auth, rate limiter, logging framework, or API-error package was added because each requires a decision, a defined server boundary, or implementation authorization.

### B. Required later and deferrable

- PostgreSQL driver (`pg` or another approved driver), after the PostgreSQL runtime/provider and server composition are approved.
- ORM tooling (`drizzle-orm` plus its migration tooling, or Prisma plus its client/CLI), after D-05 and the practical transaction/migration comparison are approved.
- Better Auth and any required adapter/plugins, after D-06, phone-first identity policy, email/SMS delivery ownership, OAuth linking policy, admin MFA, and security review are approved.
- PostgreSQL integration-test tooling, after the database test strategy is selected. No database server or Docker package is needed for this audit.
- Production logging/observability, after deployment, redaction, retention, alert ownership, and monitoring decisions are defined.
- Rate limiting for custom Route Handlers, after endpoint inventory, reverse-proxy limits, storage strategy, and abuse policies are approved. Better Auth’s built-in limits would not cover the whole application.
- Additional cookie/session helpers, only if the approved authentication implementation needs them; Next.js server cookies and the selected auth package may already cover the required behavior.

### C. Requires owner or maintainer decision before installation

- ORM: Drizzle versus Prisma (D-05); both affect schema ownership, migrations, auth adapters, transactions, and ledger testing.
- Authentication: Better Auth versus an alternative (D-06); Better Auth remains a candidate, not an approved dependency.
- Phone-only versus email-required account policy, including recovery and duplicate-account behavior.
- Email and SMS/OTP providers, OAuth providers, callback ownership, and operating costs (D-07).
- PostgreSQL provider/region, hosting topology, budget, backup/RPO/RTO, and qualified operations owner (D-02 through D-04 and D-08 through D-09).
- Authoritative catalog, price, and inventory source, plus order-status authority (D-10 through D-11).
- Points, wallet, coupon, admin permission/MFA, and customer-data retention policies (D-12 through D-16).

## Packages deliberately not installed

| Candidate | Decision |
|---|---|
| `pg` | Deferred until the approved PostgreSQL/server foundation and driver choice are confirmed. |
| `drizzle-orm`, `drizzle-kit`, Prisma packages | Deferred; ORM choice is explicitly pending. |
| `better-auth` | Deferred; authentication and phone/email policy are not approved. |
| SMS/email provider SDKs | Not installed by instruction; providers are not selected. |
| Redis-backed or in-memory rate-limit packages | Deferred until deployment and rate-limit storage/abuse policy are decided. |
| `pino`/other logging packages | Deferred until production logging, redaction, retention, and alert ownership are decided. |
| API error/HTTP helper packages | Deferred; the conceptual error envelope can be implemented within the approved API foundation later. |
| Docker/PostgreSQL server | Not npm dependencies and explicitly outside this task. |

## Verification results

| Check | Result |
|---|---|
| `npm ls --depth=0` | Passed; all direct dependencies resolved. |
| `npm run typecheck` | Passed. |
| `npm run lint` | Passed with no reported errors. |
| `npm run test` | Passed: 8 test files, 38 tests. Vitest emitted its existing future `configLoader: 'native'` warning only. |
| `npm run build` | Not completed: Next.js hit `EPERM` while opening/unlinking existing `.next` build files. No source or dependency error was reported. `.next` was not deleted or replaced. |

The build was attempted only after confirming that port 3000 had no listener. The existing `.next` lock condition still prevented the build; resolving it safely requires coordination with the process holding those files and is outside dependency setup.

## Next step for Backend Foundation

Obtain explicit approval for the architecture and D-05/D-06 decisions, then run the isolated ORM selection exercise required by the planning documents: idempotent order write, unique coupon redemption, concurrent atomic ledger write, and an expand/contract migration. After the owner approves the result, install only the selected PostgreSQL driver, ORM/migration tooling, and authentication package, then define the server-only composition and test strategy in a separately authorized Backend implementation task.

No Backend implementation was started by this task. Awaiting owner approval.
