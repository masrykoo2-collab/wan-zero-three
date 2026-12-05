# Final recommendation

## Recommended direction

The evidence supports this **provisional** pairing for One Zero Three:

1. **ORM: Drizzle ORM**, conditional on maintainer SQL/PostgreSQL fluency and a real PostgreSQL concurrency POC.
2. **Authentication: Better Auth**, conditional on the phone-first policy, provider selection, explicit OAuth-linking policy, admin MFA, and security review.

This is a recommendation, not an approval. No package was installed in the application root and no Backend Foundation was started.

## Why this pairing fits

Drizzle keeps PostgreSQL transaction boundaries, conditional updates, unique constraints, and lock-oriented SQL visible for the project’s order, coupon, points, and wallet integrity requirements. Prisma remains technically capable and is preferable if the maintainer has substantially stronger Prisma experience; its generated client and migration workflow are valid, but exact PostgreSQL locking still requires raw/typed SQL and careful transaction ownership.

Better Auth provides a much smaller security-sensitive implementation surface than custom authentication: Next.js App Router integration, password flows, phone/password sign-in, phone OTP hooks, sessions/revocation, OAuth, linking controls, and 2FA plugins are documented. It still does not supply the SMS/email provider, Egyptian deliverability, app permissions, admin policy, business authorization, or phone-only account decision.

## Evidence limits

- Static ORM schemas, TypeScript checks, safety markers, and Prisma schema validation passed.
- Custom authentication local checks passed for E.164 normalization, scrypt, password login, expiry, revocation, one-use OTP, attempt limits, and RBAC.
- Better Auth configuration construction passed locally, including phone plugin, OTP attempt limit, 2FA plugin, and disabled implicit linking.
- PostgreSQL transaction/concurrency tests A–E were not run because no disposable PostgreSQL instance or `DATABASE_URL` existed.
- Real SMS/email/OAuth/recovery and provider account-linking flows were not run by design.

Therefore the recommendation is evidence-supported but not yet production-qualified.

## Required owner decisions before installation

- Approve or reject the recommended ORM and authentication pairing (D-05/D-06).
- Decide whether phone-first accounts require a real email or support a phone-only identity/recovery model.
- Approve email and Egyptian SMS/OTP providers, sender ownership, budgets, delivery monitoring, and abuse limits.
- Approve OAuth providers, redirect ownership, privacy/terms, and explicit account-linking UX.
- Define admin roles, granular financial permissions, mandatory MFA method, recovery, and audit ownership.
- Approve PostgreSQL provider/region/topology, backup/RPO/RTO, and name the qualified database/operations owner.
- Approve the authoritative catalog/price/stock source and order-status authority.

## Next technical gate

Run the isolated ORM POC against a disposable PostgreSQL instance using synthetic data only. Execute order idempotency, limited coupon concurrency, concurrent points, concurrent wallet debit/credit, and expand/contract migration tests through both ORM paths. Record SQL, constraints, lock behavior, serialization/deadlock handling, rollback behavior, and migration recovery steps.

After the owner approves the result, install the selected versions only in the main project and begin a separately authorized Backend Foundation task. Until then, stop here and await approval.
