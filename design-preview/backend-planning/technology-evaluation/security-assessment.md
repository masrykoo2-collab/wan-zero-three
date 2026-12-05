# Security assessment

## Baseline

The assessment follows the [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), and applicable [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) controls.

## ORM security boundary

Neither ORM provides business authorization or ledger correctness automatically.

- PostgreSQL must enforce primary keys, foreign keys, unique idempotency keys, unique redemption constraints, check constraints, and least-privilege grants.
- Domain services must calculate prices, coupons, points, wallet amounts, and order totals on the server; browser totals are untrusted.
- Every order/coupon/ledger mutation must use one transaction, a stable idempotency key, an immutable request fingerprint where needed, and explicit retry handling for serialization/deadlock failures.
- Ledger rows must be append-only. Reversals are compensating entries with audit links; direct balance edits are not an acceptable recovery technique.
- Row locks or conditional updates must be selected deliberately. An ORM cannot replace concurrency tests against real PostgreSQL.
- Migrations need expand/backfill/contract staging, reviewed SQL, backups, restore drills, and forward-repair notes. A rollback is not always possible after destructive data changes.
- Database credentials must be separate for runtime, migration, backup, and read-only monitoring. No superuser credential belongs in Next.js.

## Authentication security boundary

Better Auth can reduce the amount of security-sensitive code, but the application still owns policy and deployment controls:

- Hash passwords with an approved adaptive password KDF and compare without leaking timing-sensitive account existence. The custom PoC uses scrypt only as a local demonstration; production parameters and operational rehash policy require review.
- Use generic login/recovery responses to reduce account enumeration.
- Store phone numbers canonically as E.164 and require ownership verification before assigning or changing the number.
- OTPs need short expiry, one-use records, hashed storage where practical, attempt limits, resend cooldowns, per-number and per-IP limits, spend/fraud ceilings, and provider callback authenticity checks.
- Use HTTPS-only, HttpOnly cookies with deliberate SameSite and domain/path settings. Rotate session identifiers at authentication and privilege changes; revoke sessions on password/security changes according to policy.
- Disable implicit OAuth linking. Require a currently authenticated session and provider proof before linking Google or Facebook. Never grant admin based on provider profile fields.
- Enforce server-side role and capability checks on every order, refund, points, wallet, coupon, and admin mutation. Admin MFA is mandatory; SMS alone is not sufficient for financial/privileged operations.
- Protect state-changing routes with Origin/CSRF controls, non-simple requests where applicable, request-size/time limits, and rate limits independent from auth-library limits.
- Redact passwords, OTPs, cookies, access/refresh tokens, phone numbers where not needed, and financial identifiers from logs. Keep append-only audit events for privileged changes.
- Keep secrets in the approved secret store/environment mechanism. Never add OAuth credentials, provider keys, database URLs, or production customer data to the PoC or Git.

## Better Auth versus custom risk

| Area | Better Auth | Custom authentication |
|---|---|---|
| Security code volume | Lower: sessions, password flows, phone plugin, OAuth integration, linking controls, and 2FA primitives exist. | High: every lifecycle and edge case is owned by the project. |
| Policy flexibility | Good, but phone-only identity and app-specific permissions require configuration/application code. | Maximum, with maximum test and audit burden. |
| Operational risk | Upgrade/plugin/schema regressions must be tested; defaults must be reviewed. | Long-term vulnerability and maintenance ownership remains internal. |
| Main project risk | Misinterpreting plugin support as complete SMS/email/OAuth/admin security. | Missing subtle protocol, recovery, session, or abuse control. |

## Security recommendation

Use Better Auth as the leading candidate only after explicit phone identity, provider, linking, MFA, and recovery decisions. Keep all commerce authorization and financial/ledger controls in project-owned server services. Reject custom authentication unless there is a named security maintainer, formal threat model, test plan, incident process, and willingness to maintain it indefinitely.
