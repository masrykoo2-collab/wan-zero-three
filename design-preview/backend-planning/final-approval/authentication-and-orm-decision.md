# Authentication and ORM Decision

**Status:** Provisional recommendation; technical and owner approval required. No auth or ORM package is installed in the project.

## Project facts and requirements

The project uses Next.js 16.4.6 App Router, React 19.3.0 and TypeScript 5, with Zod already available. There is no DB, ORM, auth, API Route Handler, account store or backend session implementation. Required flows include email registration/login, phone registration/login, password recovery by email or phone, Google and Facebook OAuth, durable sessions/logout, and staff/admin access control. The actual delivery vendors and policy are not selected.

## Better Auth: candidate evaluation

Better Auth provides a Next.js integration that can mount its handler in an App Router route, built-in email/password, social OAuth provider support, phone-number plugin and database adapters. It can therefore satisfy the functional shape with one application-level integration, but does not remove deployment, transport, role, or abuse-control work. [Next.js integration](https://better-auth.com/docs/integrations/next), [email/password](https://better-auth.com/docs/authentication/email-password), [OAuth](https://better-auth.com/docs/concepts/oauth), [phone plugin](https://better-auth.com/docs/plugins/phone-number), [Drizzle adapter](https://better-auth.com/docs/adapters/drizzle)

| Requirement | What Better Auth provides/documented | Still needed from One Zero Three or a provider |
|---|---|---|
| Email registration/login | Email/password authentication and APIs | Configure sending/verification, sender domain, SPF/DKIM/DMARC, anti-enumeration behavior, and email operations |
| Phone registration/login | Phone plugin supports verify/sign-up flows and phone + password sign-in | SMS sender/provider callback, Egyptian/E.164 normalization, deliverability/cost controls, prove number ownership before allowing it as a recovery identifier |
| Password recovery | Email recovery utilities; phone plugin has reset OTP flow for verified numbers | Secure sender, consistent generic responses, token/OTP lifecycle, session revocation policy and end-to-end testing |
| Google/Facebook OAuth | Built-in social provider configuration | Create provider apps, approved redirect URIs, verified secrets, test consent and callback; owner must approve privacy/terms and provider accounts |
| Sessions/logout | Session handling and cookie controls | Configure production host/cookie domain, rotation, revocation, retention, inactivity and all-device logout behavior; monitor signing-key rotation |
| Admin authentication | Admin plugin for auth user/role administration; separate 2FA plugin exists | Admin MFA must be enforced; define app-specific permissions and check them on every order, ledger, wallet and rule endpoint; audit actor/actions |
| Rate limits/abuse | Built-in auth rate limiter and phone OTP attempt limits are documented | Review exact endpoint/window policy; add IP/account/phone-provider cost limits and reverse-proxy limits; rate-limit custom order/coupon/admin APIs independently |
| Account linking | Supports provider-account linking; docs describe default linking of verified same-email identity | Owner must choose explicit proof/link UX, duplicate resolution, unlink restrictions and phone/email account collisions; safer default is no implicit linking until policy and tests approved |
| Admin MFA | 2FA plugin is available; Admin plugin assigns admin role but does not equal MFA | Require MFA for every staff/admin account and step-up verification for high-risk rule/ledger adjustments; test all login methods and recovery bypasses |

### Important phone/email data-model issue

Better Auth’s email documentation describes email as required for its users, while its phone plugin can create a user after OTP verification and supports a configurable temporary email-generation function for phone signup. Do not silently generate an uncontactable mailbox and treat it as verified. The owner must decide whether phone-first customers must also provide a real email, or whether the product will support a phone-only profile with an internal non-delivery identifier and phone recovery only. Test unique constraints, duplicate conversion to real email, and account recovery before adoption. [Better Auth email](https://better-auth.com/docs/concepts/email), [phone signup behavior](https://better-auth.com/docs/plugins/phone-number)

### Security and operational conditions before approval

- Use HTTPS-only Secure, HttpOnly cookies; evaluate SameSite and proxy behavior; keep trusted origins and OAuth callback URLs exact. Better Auth describes production secure cookies and SameSite defaults, but exact proxy/cross-subdomain configuration remains project-specific. [Cookie documentation](https://better-auth.com/docs/concepts/cookies)
- Validate OAuth state/callback and account ownership; disable or constrain implicit account linking until approved. Do not merge identities solely because phone/email strings match without verified proof.
- Email must use a selected transactional provider. Better Auth provides callbacks/utilities, not the mail service or deliverability. Phone plugin’s sendOTP callback must call a selected SMS provider. OTP costs, sender registration, Egypt-specific deliverability, and fraud controls are unresolved.
- Enforce app-level least-privilege authorization. The Admin plugin is not a complete store back office and must not let a broad admin role automatically imply every ledger/policy action. Set up separate staff role capabilities for order status, refund approval, points rules, wallet adjustments, and user support.
- Require MFA for privileged accounts, preferably TOTP or another owner-approved strong factor; OTP over SMS alone is not sufficient for admin security. Recovery factors need controlled operational handling.
- Better Auth includes a configurable rate limiter and phone OTP verification attempts, but custom server-to-server calls may not receive the same endpoint protection. Route Handlers need independent limits and database constraints. [Rate limit](https://better-auth.com/docs/concepts/rate-limit), [phone OTP protection](https://better-auth.com/docs/plugins/phone-number), [2FA plugin](https://better-auth.com/docs/plugins/2fa)
- Choose a supported adapter/version, review migrations and transaction behavior, and pin/auth test before accepting customers. Verify session revocation and password reset across email, phone, Google, Facebook, and linked identities.

**Recommendation:** retain Better Auth as the leading application-integrated candidate, conditional on resolving phone-only identity policy, selecting SMS/email services, explicit OAuth linking policy, app-specific staff authorization, enforced admin MFA, and a security review of the exact stable release/configuration. If the project cannot own these responsibilities, evaluate managed Supabase Auth or another managed identity provider rather than treating the plugin as complete operations.

## Drizzle versus Prisma for this PostgreSQL ledger

| Criterion | Drizzle | Prisma |
|---|---|---|
| PostgreSQL | Supported; schema and query model are SQL-like | Supported; declarative schema and generated typed client |
| Transaction correctness | Explicit transactions and nested savepoints; still requires correct locking, isolation and constraints | Callback/batch transaction APIs; still requires correct locking, isolation and constraints |
| Ledger operations | Reads more like SQL, making unique constraints, row locks, append-only inserts, and custom PostgreSQL SQL visible | Higher-level client ergonomics; use parameterized raw SQL for operations needing exact PG behavior |
| Database constraints | SQL-first migrations and schema definitions make DB behavior explicit | Schema model plus generated SQL migrations; migrations are customizable for database-specific operations |
| Migration safety | Drizzle Kit can generate SQL and run migrations; production discipline still required | Prisma Migrate maintains migration history; generated SQL can be edited; safe expand/backfill/contract still a team responsibility |
| Developer experience | Concise for SQL-fluent developers, with explicit query responsibility | Strong model-oriented workflows and generated client may help teams preferring schema abstraction |
| Long-term maintenance | Less hidden behavior for SQL experts; maintainers need continued SQL proficiency | Broad ORM workflow; generated client and toolchain become part of builds and upgrades |
| Team familiarity | Unknown | Unknown |

The official docs expose transaction/migration capabilities in both. Neither guarantees a correct ledger: enforce uniqueness and foreign keys in Postgres, write the event and materialized balance in one transaction, and test concurrent duplicate submissions. [Drizzle transactions](https://orm.drizzle.team/docs/transactions), [Drizzle Kit](https://orm.drizzle.team/docs/kit-overview), [Prisma transactions](https://www.prisma.io/docs/orm/fundamentals/transactions), [Prisma Migrate](https://www.prisma.io/docs/orm/v7/prisma-migrate)

**Conditional recommendation:** select Drizzle only if the maintainers who will own database changes are comfortable reviewing SQL and Postgres locking. Otherwise select Prisma if the maintainers already have stronger Prisma experience. Do not use both for the same domain tables.

### Practical selection test (before adopting either)

In an isolated disposable environment during the later implementation phase, have the actual maintainers implement the same narrow exercise with each candidate: a unique idempotent order write with immutable item snapshots; a coupon redemption guarded by a unique constraint; an atomic ledger + balance update under concurrent duplicate requests; and an expand/contract migration with a safe rollback/forward-repair note. Compare generated SQL, lock semantics, failure rollback, migration reviewability, type ergonomics and how confidently another maintainer can diagnose the result. This is a future evaluation, not work performed here.

## Decision

Better Auth is a conditional candidate; Drizzle versus Prisma remains open until team experience is known and the practical selection test is reviewed. Both choices block implementation because they affect schema, migration ownership, auth adapters, session behavior and security testing. See the [owner decision register](owner-decision-register.md).

