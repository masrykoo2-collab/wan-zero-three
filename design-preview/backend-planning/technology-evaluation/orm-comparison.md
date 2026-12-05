# ORM comparison: Drizzle ORM vs Prisma ORM

**Evaluation date:** 2 December 2026  
**Versions evaluated in the isolated PoC:** Drizzle ORM `0.45.4`, Drizzle Kit `0.31.11`, Prisma ORM `7.10.1`, `@prisma/client` `7.10.1`, `pg` `8.23.1`, TypeScript `5.9.3`.

This is a technology evaluation only. Neither ORM was installed in the application root, and no project database was created or migrated.

## Evidence sources

- [Drizzle PostgreSQL getting started](https://orm.drizzle.team/docs/get-started/postgresql-new) — PostgreSQL drivers and setup.
- [Drizzle transactions](https://orm.drizzle.team/docs/transactions) — transactions, savepoints, isolation levels, and rollback.
- [Drizzle relations and foreign keys](https://orm.drizzle.team/docs/relations) — application relations are distinct from database constraints.
- [Drizzle Kit overview](https://orm.drizzle.team/docs/kit-overview) — schema and SQL migration workflow.
- [Prisma PostgreSQL quickstart](https://www.prisma.io/docs/orm/overview/databases/postgresql) — PostgreSQL support and setup.
- [Prisma transactions](https://www.prisma.io/docs/orm/prisma-client/queries/transactions) — interactive transactions, isolation, and retry considerations.
- [Prisma raw SQL](https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/raw-queries) — escape hatch for PostgreSQL-specific statements.
- [Prisma Migrate](https://www.prisma.io/docs/orm/prisma-migrate) — migration workflow and production deployment.
- [node-postgres pooling](https://node-postgres.com/features/pooling) — connection-pool behavior used by the Drizzle PoC driver.

## Comparison

| Criterion | Drizzle | Prisma | One Zero Three assessment |
|---|---|---|---|
| PostgreSQL compatibility | Native PostgreSQL dialects and drivers; SQL remains close to the database. | First-class PostgreSQL connector and generated client. | Both fit the target database. |
| Transactions | `db.transaction`, nested savepoints, and PostgreSQL isolation configuration are explicit in the API. | Interactive and batch transactions with configurable isolation; retry/deadlock handling remains application responsibility. | Both can protect order and ledger units; neither makes business invariants automatic. |
| Concurrent writes | SQL expressions, `UPDATE ... WHERE`, `FOR UPDATE`/locking SQL, and isolation can be kept visible through `sql`. | Use client operations for ordinary writes and `$queryRaw`/typed SQL for exact locking or PostgreSQL-specific behavior. | Drizzle makes the critical SQL more reviewable for a SQL-fluent maintainer. |
| Row-level locking | Direct SQL is natural; exact lock clauses are visible. | Supported through raw SQL/typed SQL rather than the high-level CRUD API. | Drizzle has lower friction for ledger and coupon locks. |
| Unique constraints | Declared in TypeScript schema and enforced by PostgreSQL. | Declared in Prisma schema and enforced by PostgreSQL. | Equivalent if the migration is actually applied and errors are handled. |
| Atomic ledger operations | Transaction callback plus SQL arithmetic and conditional updates are straightforward. | Interactive transaction plus raw/typed SQL is capable, but the team must avoid accidental use of a second client outside `tx`. | Both pass design requirements; Drizzle is more explicit. |
| Idempotent orders | `ON CONFLICT` and payload-hash comparison can be written directly. | `upsert` or raw `ON CONFLICT`; payload mismatch must be an explicit domain check. | Both require a unique database key and stored request fingerprint. |
| Coupon redemption concurrency | Conditional decrement and unique redemption insert can be composed in one transaction. | Same PostgreSQL pattern, normally using raw SQL for the conditional decrement. | Database constraint and transaction, not ORM branding, determine correctness. |
| Migration workflow | Drizzle Kit generates/reviews SQL; the team owns SQL review and expand/contract discipline. | Prisma Migrate tracks migration history and generated SQL; custom SQL is available, and destructive changes require deliberate review. | Prisma has more guided workflow; Drizzle gives more direct control. |
| Expand/contract changes | Strong fit for explicit additive/backfill/contract SQL, but no automatic safety guarantee. | Supported as a team migration pattern; generated migration must still be reviewed and staged. | Neither makes a destructive contract safe by itself. |
| TypeScript inference | Schema-first TypeScript inference; no generated client step for ordinary queries. | Generated client gives strong model/API types, but generation is an extra lifecycle step. | Drizzle reduces generated-artifact drift; Prisma is more uniform for teams preferring generated APIs. |
| Next.js App Router | Server-only module can use Drizzle and `pg`; keep the pool out of client bundles. | Prisma Client is server-only; Next.js integration needs singleton/client lifecycle discipline. | Both fit Route Handlers and Server Components when boundaries are respected. |
| Connection pooling | Delegated to `pg.Pool` or the selected driver; pool size must match deployment. | Prisma manages its own pool/engine behavior; pool limits and serverless connection pressure still need deployment configuration. | Long-running app nodes are simpler for both; serverless needs a provider/pooling plan. |
| Serverless vs long-running | Driver choice is visible and can use serverless-oriented drivers, but transaction duration and connection limits remain. | Prisma supports serverless patterns but adds generated/runtime engine considerations and connection management. | The planned self-hosted long-running topology reduces this difference. |
| Testing/maintenance | SQL and schema are easy to inspect; test coverage must include database behavior. | Generated client gives consistent API; migration and generation steps must be present in CI. | Both are maintainable; team experience is decisive. |
| Operational complexity | Smaller runtime abstraction; more SQL ownership and migration review. | More generated/runtime tooling; higher abstraction and a clearer standard workflow. | Drizzle shifts complexity to SQL review; Prisma shifts it to generated tooling. |
| Upgrade risk | Pre-1.0 API line requires pinned versions and upgrade tests. | Stable 7.x evaluated; Prisma 8 is a release candidate and was not selected. | Pin exact versions and test migrations before upgrades. |

## Practical PoC evidence

The isolated PoC contains both schemas for Users, Products, Orders, Order Items, Coupons, Coupon Redemptions, Points Ledger, Wallet Ledger, and Auth Sessions. It also contains explicit safety markers for order idempotency, conditional coupon claims, and non-negative wallet debits.

- Drizzle TypeScript check: passed.
- Prisma schema validation: passed with Prisma `7.10.1`.
- Static model/safety checks: passed.
- PostgreSQL transactions, row locks, duplicate requests, concurrent coupon claims, concurrent ledgers, and migration application: **not run** because no disposable PostgreSQL instance or `DATABASE_URL` was available.

The PoC therefore provides compile/schema evidence, not a concurrency benchmark or proof of database behavior.

## Recommendation

**Provisional technical recommendation: Drizzle**, if the maintainer who will own database changes is comfortable reviewing PostgreSQL SQL and lock semantics. It maps more directly to the project’s high-integrity requirements: idempotent order writes, conditional coupon claims, append-only ledgers, balance guards, and explicit transaction/isolation choices.

**Prisma remains the correct alternative** if the maintainer has materially stronger Prisma experience or prefers generated client ergonomics over SQL visibility. Do not use both ORMs for the same domain tables.

This recommendation is not owner approval. D-05 remains pending until the owner/maintainer reviews this report and, ideally, runs the same POC against a disposable PostgreSQL instance with the four concurrency scenarios.
