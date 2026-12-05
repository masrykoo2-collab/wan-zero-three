# Authentication comparison: Better Auth vs custom authentication

**Evaluation date:** 2 December 2026  
**Better Auth version evaluated in the isolated PoC:** `1.7.29`.

No provider credentials, SMS, email, Google, Facebook, or production database were used.

## Evidence sources

- [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next) — App Router handler integration.
- [Better Auth phone number plugin](https://better-auth.com/docs/plugins/phone-number) — phone verification, phone/password sign-in, temporary email requirement, and OTP attempt limits.
- [Better Auth email/password](https://better-auth.com/docs/authentication/email-password) — built-in password flow.
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management) — session cache and revocation implications.
- [Better Auth user/account linking](https://better-auth.com/docs/concepts/users-accounts) — implicit linking defaults and disabling implicit linking.
- [Better Auth 2FA](https://better-auth.com/docs/plugins/2fa) — TOTP/OTP and backup-code capabilities.
- [Better Auth database adapters](https://better-auth.com/docs/concepts/database) — database, Drizzle, and Prisma adapter model.
- [Better Auth security reference](https://better-auth.com/docs/reference/security) — CSRF safeguards and session revocation.
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

## Comparison

| Requirement | Better Auth | Custom authentication | One Zero Three implication |
|---|---|---|---|
| Phone-first registration | Phone plugin supports sign-up after verification, but requires a `getTempEmail` policy. | Full control over phone-only schema and verification state. | Better Auth is viable only after deciding real-email-required vs phone-only identity. |
| International phone login | Phone/password sign-in is documented; application must normalize and enforce E.164. | Application owns normalization and uniqueness. | Either way, normalize before lookup and store one canonical form. |
| Password login | Built-in email/password and phone/password paths. | Must implement credential lookup, generic errors, hashing, and recovery safely. | Better Auth reduces security-sensitive code. |
| SMS OTP | Plugin callback is provided; delivery provider is not. | Must implement OTP storage, hashing, expiry, replay prevention, attempts, and provider callback. | No provider can be selected or connected in this evaluation. |
| Email verification/reset | Built-in flow/callback shape; delivery, sender reputation, and bounce handling remain application/provider work. | Entire lifecycle is application-owned. | Both require an approved transactional email provider. |
| Session management | Database sessions, cookies, expiration, and revocation are available; cookie cache can delay cross-device revocation. | Must implement opaque tokens, hashing, expiry, rotation, revocation, and cookie policy. | Better Auth is safer operationally if configured with server-side sessions and sensitive-operation revalidation. |
| Session revocation | Supported, with explicit caveat for cookie-cache duration. | Straightforward only if every request checks a revocable server record. | Disable or tightly bound cookie cache for high-risk operations. |
| Google/Facebook OAuth | Provider integrations exist; real client IDs/secrets and redirect governance remain required. | Must implement OAuth state, code exchange, token validation, identity mapping, and callback errors. | Better Auth has a large implementation advantage. |
| Explicit account linking | Can disable implicit linking and require signed-in explicit linking. Default behavior must be changed for this project’s safety policy. | Explicit linking can be the only path, but all proof and race handling are custom. | Set `disableImplicitLinking: true`; never link by matching unverified contact data. |
| Duplicate accounts | Provider uniqueness and linking errors exist; phone/email collision policy remains project-specific. | Full control, full responsibility. | Owner must approve collision and account-recovery policy. |
| Admin MFA | 2FA plugin supports TOTP/OTP/backup codes; app must enforce MFA for every privileged action. | Must implement enrollment, challenge, recovery, and step-up checks. | Better Auth is preferable, but plugin presence is not authorization. |
| Roles/permissions | Admin plugin/fields do not define store-specific permissions. | Fully custom. | Use server-owned roles and granular application permissions in either case. |
| Rate limiting/brute force | Auth and phone OTP limits exist; custom order/coupon/admin endpoints still need independent controls. | Must build and operate all limits. | Add per-IP, per-account, per-phone, and spend-aware controls. |
| CSRF/cookie security | Framework safeguards and cookie controls exist; origin/trusted-origin configuration remains required. | Must implement and test all protections. | Use HTTPS-only, HttpOnly, appropriate SameSite, Origin/Fetch Metadata checks, and secure callback validation. |
| Database compatibility | Built-in Drizzle/Prisma adapters and PostgreSQL support. | Any schema is possible, but all migrations and consistency are custom. | Better Auth adapter choice follows ORM decision. |
| Next.js App Router | Official `toNextJsHandler` integration. | Route Handlers/actions must be designed and secured by the team. | Better Auth reduces integration surface. |
| Maintenance/upgrade risk | Dependency and plugin upgrades require migration/security regression tests. | Permanent in-house security ownership and larger attack surface. | Custom should be chosen only with a strong identity-security maintainer. |

## Phone-first conclusion

Better Auth does not automatically solve every phone-first requirement. Its documentation explicitly describes phone/password sign-in, but phone sign-up on verification requires a temporary email generator. That creates a product and recovery decision: require a real email, or intentionally model a phone-only account with a non-delivery internal identifier and phone-based recovery. The system must not silently treat a generated mailbox as a verified customer contact.

## Recommendation

**Provisional recommendation: Better Auth**, with these mandatory configuration decisions before adoption:

1. Decide the phone-only versus real-email-required account policy.
2. Normalize and uniquely store E.164 phone numbers before Better Auth lookup.
3. Disable implicit OAuth account linking and require explicit authenticated linking.
4. Use database-backed sessions, short/appropriate expiry, revocation tests, and no long-lived sensitive cookie cache.
5. Require TOTP or another owner-approved MFA for all staff/admin users; SMS OTP alone is not sufficient for privileged access.
6. Keep role and financial permissions server-owned and enforce them outside the auth library on every mutation.
7. Select email/SMS providers and define anti-abuse, cost, callback, and recovery policies before enabling flows.

**Custom authentication is not recommended** for this project unless the owner explicitly assigns a security-capable maintainer and accepts ownership of password, session, OAuth, recovery, abuse, audit, and upgrade security for the lifetime of the system.
