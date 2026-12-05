# Security and Operations — Final Plan

**Status:** Required operating controls; no host or security control has been configured or tested.

## Security baseline

| Area | Required control before production |
|---|---|
| SSH/provider console | SSH keys only, disable password/root login, restrict sources via VPN/IP/bastion where feasible, MFA for hosting accounts, emergency access documented and tested |
| Linux | Supported LTS, scheduled security updates, pinned and reviewed container images, vulnerability alert process, named patch owner |
| Firewall | Default deny inbound; public HTTPS on proxy only; restricted SSH; no public Postgres, Docker socket, Studio, DB metrics, or admin ports |
| Network | PostgreSQL on private network with ingress only from app, backup job and restricted admin path; TLS for cross-host DB and backup links where applicable |
| Secrets | Separate production/staging secrets; protected secret store or root-readable files; no credentials in Git, image, logs, browser variables or docs; rotate on exposure/personnel change |
| OAuth | Server-only client secrets, exact allowlisted HTTPS callbacks, state/PKCE/nonce validation, least scopes; explicitly configured account linking/merge and unlink behavior |
| Sessions | Secure HttpOnly cookies, production Secure, deliberate SameSite/CSRF/Origin controls, session rotation/revocation, no tokens in localStorage or client response |
| OTP/password reset | Verified contact channel, short-lived single-use tokens, resend cooldown, per-account/IP/provider spend limits, generic responses to prevent account enumeration |
| Admin | MFA required for every staff/admin user, server-side scoped permission checks on every action, least privilege, recovery process, quarterly access review |
| DB access | Separate migration, runtime, backup and read-only monitoring roles; runtime has only required grants; no superuser credential in Next.js |
| Request security | Zod validation and body limits, parameterized SQL, output encoding, CSRF controls for cookie mutations, narrow CORS/CSP, no client-supplied authoritative price/status/balance |
| Abuse limits | Proxy + application rate limits for login, recovery, OTP, order, coupon, admin, and wallet actions; shared store or DB coordination if multiple app replicas; alert on SMS/coupon abuse |
| Audit | Append-only points and wallet ledgers; compensating reversals; auditable rule changes, order transitions, admin adjustments; redact secret/PII values |
| Backups | Encrypt locally before off-site upload; separate key custody and credentials; checksum, retention, restore test, WAL lag alerts if Plan B |
| Monitoring | Host/DB/app uptime, CPU/RAM/disk, DB connections/locks/slow queries, failed OTP/auth, order commit failures, ledger discrepancies, backup freshness, TLS expiry, container restarts |
| Incident response | Named on-call escalation, credential rotation, evidence preservation, recovery runbooks, customer impact assessment and post-incident review |
| Data lifecycle | Minimize collection, define access/retention/deletion/export policy, redact non-production data, verify legal/location obligations before selecting hosting region |

Next.js documents reverse-proxy recommendations for self-hosted applications; proxy limits should complement, not replace, application authorization and rate controls. Better Auth documents secure production cookies and built-in rate limiting, but configuration and custom domain endpoints still require review. [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting), [Better Auth security](https://better-auth.com/docs/reference/security), [Better Auth cookies](https://better-auth.com/docs/concepts/cookies), [Better Auth rate limiting](https://better-auth.com/docs/concepts/rate-limit)

## Better Auth-specific guardrails

- Better Auth phone integration needs the project to implement SMS delivery callback; OTP delivery provider and Egypt-region route are unselected. Set per-number, IP and aggregate spend ceilings and verify provider callbacks/logging do not expose OTPs.
- Phone number + password sign-in is documented, as is phone OTP verification and reset. Confirm phone uniqueness, verification required before sign-in, recycled-number handling, duplicate email/phone, and account recovery before launch.
- Better Auth's email features need an email provider callback and sender setup. Own DNS/domain reputation and bounce/complaint monitoring.
- Admin plugin roles are not sufficient as store permissions and do not automatically enforce MFA. Require MFA separately and add per-action application checks, immutable audit record, and approval workflow for high-value adjustments.
- Choose explicit OAuth linking behavior; a verified same-email provider may be auto-linked by default. The owner must approve whether that behavior is acceptable; safer initial policy is explicit linking after proving the existing account.
- A second app replica requires shared/coherent auth storage/rate limiting and Next.js cache/deployment consistency. Do not assume in-memory limits or local cache is shared.

## Operational owners — currently unassigned

| Responsibility | Required accountable role | Current status |
|---|---|---|
| Linux/server patching and access review | Named infrastructure operator | **Unassigned — launch blocker for self-hosted production** |
| PostgreSQL upgrades, roles, monitoring and capacity | Named PostgreSQL operator | **Unassigned — launch blocker** |
| Backup job, key custody and archive-lag alerts | Named backup custodian plus recovery deputy | **Unassigned — launch blocker** |
| Restore drills and ledger reconciliation | DB operator + finance/business approver | **Unassigned — launch blocker** |
| Application deploy, rollback, incident triage | Named application on-call owner | **Unassigned — launch blocker** |
| Auth providers, OAuth keys, SMS/email deliverability | Auth service owner | **Unassigned** |
| Admin roster/MFA/permissions | Store owner or delegated security administrator | **Unassigned** |
| Business status/points/refund decisions | Named operations/finance owner | **Unassigned** |

The owner must name primary and deputy operators, on-call response expectations and access-review cadence. Linux/PostgreSQL experience has not been established. If no qualified operator can own these duties, **do not launch a self-hosted DB**. Evaluate a managed PostgreSQL service with contractually reviewed backups/PITR/region/support, or managed Supabase, subject to explicitly revisiting the self-hosting preference, data-processing terms and updated cost approval.

## Security incident and restore coordination

For suspected credential compromise, isolate affected credentials/hosts, preserve logs, rotate affected keys through a separate secure channel, revoke sessions, assess whether orders/ledger were altered, restore only from verified clean state, and reconcile compensating entries with business sign-off. For data access requests/deletion, follow the approved retention/legal policy and preserve ledger integrity through redaction/anonymization only where legally and technically approved; never silently delete transactions. See [backup and recovery](backup-and-recovery-final.md) and [order/ledger controls](order-points-wallet-integrity.md).

## Customer data and jurisdiction uncertainty

The system is intended for EGP and Egyptian customers based on project context, but the hosting region and applicable legal duties have not been confirmed. Before selecting a provider/region, review Egyptian data-protection, consumer, retention and cross-border transfer obligations with qualified local counsel. No legal conclusion is made in this technical plan.
