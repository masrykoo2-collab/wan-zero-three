# PoC test results

## Isolation and safety

The PoC lives under this directory with independent `package.json` and Lockfiles. The application root `package.json`, root `package-lock.json`, source tree, `.env.local`, and database were not changed or used. No real OAuth/SMS/email credentials were supplied.

Evaluated package versions:

| PoC | Packages |
|---|---|
| ORM | `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `pg@8.23.1`, `prisma@7.10.1`, `@prisma/client@7.10.1`, TypeScript `5.9.3` |
| Authentication | `better-auth@1.7.29`, TypeScript `5.9.3` |

## Environment limitation

No local `psql`, PostgreSQL service, listener on port 5432, or `DATABASE_URL` was available. No temporary database was provisioned. Consequently, no claim is made about successful database transactions, locks, isolation, concurrency, migration application, or rollback.

## ORM results

| Test | Drizzle | Prisma | Result/evidence |
|---|---|---|---|
| Required domain schema | Passed | Passed | Both isolated schemas model Users, Products, Orders, Order Items, Coupons, Coupon Redemptions, Points Ledger, Wallet Ledger, and Auth Sessions. |
| TypeScript check | Passed | Passed through shared PoC check | `npm run typecheck` passed in `orm-poc`. |
| Schema validation | N/A without DB migration | Passed | `prisma validate --schema src/prisma/schema.prisma` passed on Prisma `7.10.1`. |
| A — order idempotency | Not run | Not run | Requires PostgreSQL unique constraint and concurrent requests. PoC includes `ON CONFLICT`/unique-key design and payload hash field. |
| B — coupon concurrency | Not run | Not run | Requires two real transactions against the same row. PoC includes conditional decrement and unique redemption constraint. |
| C — points atomicity | Not run | Not run | Requires concurrent ledger inserts and balance transaction. Both schemas include per-user idempotency uniqueness. |
| D — wallet ledger | Not run | Not run | Requires conditional non-negative balance update and rollback observation. Ledger is modeled append-only; no balance mutation was executed. |
| E — expand/contract migration | Not run | Not run | Requires applying additive/backfill/contract migrations to a disposable database and testing rollback/forward repair. |
| Static safety markers | Passed | Passed | Verified idempotency, coupon-use guard, wallet non-negative guard, unique constraints, and all domain model names. |

The ORM test harness prints `INTEGRATION SKIPPED` when `DATABASE_URL` is absent and deliberately refuses to migrate an unknown URL.

## Authentication results

| Test | Result |
|---|---|
| Better Auth package/config construction | Passed | `betterAuth` configuration with phone plugin, OTP attempt limit, 2FA plugin, and disabled implicit linking loaded locally. No database endpoints were exercised. |
| E.164 normalization | Passed | Synthetic local test number only; no owner demo credentials used. |
| Password hashing | Passed | Node scrypt with random salt; plaintext is never persisted. |
| Phone/password login | Passed in custom local core | Synthetic local account only. |
| Session expiry | Passed in custom local core | Deterministic clock assertions. |
| Session revocation | Passed in custom local core | Revoked token rejected. |
| Mock OTP verification | Passed in custom local core | One-use behavior, expiry/attempt state, and three-attempt limit tested. |
| Admin/customer authorization | Passed in custom local core | Customer cannot satisfy admin role check. |
| Password recovery | Not integrated | Requires approved email/SMS delivery and recovery policy. Requirements are documented, not simulated as production. |
| Real SMS/email | Not run | Explicitly prohibited and no provider approved. |
| Google/Facebook OAuth | Not run | No real app IDs/secrets or provider calls. |
| OAuth account linking | Configuration evidence only | Better Auth was configured with implicit linking disabled; provider ownership proof was not tested. |

## Reproduction commands

From `orm-poc`:

```text
npm install --ignore-scripts
npm run typecheck
npm run prisma:validate
node --experimental-strip-types src/run-poc.ts
```

From `auth-poc`:

```text
npm install --ignore-scripts
npm run typecheck
node --experimental-strip-types src/run-auth-poc.ts
```

`tsx` was not used for the final run because this environment returned `uv_os_get_passwd/ENOMEM`; native Node TypeScript stripping ran the source checks successfully. Lifecycle scripts were disabled during PoC installation; no application package was affected.

## Required next experiment

Provision a disposable, isolated PostgreSQL test instance with a synthetic database URL, then implement the same five ORM scenarios through both ORM adapters. Record SQL, isolation level, lock waits/deadlocks, constraint errors, retry behavior, migration output, and cleanup. Do not point the harness at production or `.env.local`.
