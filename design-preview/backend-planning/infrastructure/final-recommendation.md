# Final Infrastructure Recommendation

**Prepared:** 1 December 2026  
**Decision status:** recommendation for review; do not implement until the owner approves the open choices.

## Recommendation

Adopt **Option B: standalone PostgreSQL with the business backend and authentication integrated into the Next.js App Router application**, deployed self-hosted. For the first production topology, use a small Next.js app host and a separate private PostgreSQL host. Use Docker Compose per host if the operator is comfortable with Docker; Compose is suitable for a small fixed set of services but is not multi-host orchestration or automatic failover.

This is the least complicated architecture that supports the immediate business requirement: validate and durably record each order on the server before returning a WhatsApp link. It keeps order, points, wallet, and authentication authorization inside one controlled backend boundary, uses standard PostgreSQL, and can grow by separating/replicating app instances and strengthening DB backup/standby operations without replacing the core data model.

## Recommended stack (provisional)

| Layer | Recommendation | Reason / condition |
|---|---|---|
| Application | Existing Next.js 16 App Router + TypeScript, Node production runtime | Matches the inspected project; future Route Handlers remain same-origin |
| Database | PostgreSQL, private network; separate host for production | Portable durable source of truth for orders, identity references, points ledger, and wallet transactions |
| ORM | Drizzle if maintainers are comfortable with SQL-like TypeScript; otherwise Prisma | Ledger correctness needs explicit transactions and constraints. Both support migrations and transactions; team expertise is not known, so this remains conditional |
| Authentication | Better Auth candidate with PostgreSQL adapter; configure email/password, Google/Facebook OAuth, and phone OTP plugin only after security and delivery design review | One application integration can cover required flows. SMS/email transport and secure operations still need providers and monitoring |
| Reverse proxy | Caddy or Nginx with HTTPS | Small public surface, TLS termination, request limits, rate limits and proxy hardening |
| Runtime | Ubuntu LTS + pinned Docker Engine/Compose, or systemd Node + PostgreSQL if operator prefers fewer container layers | Self-hosted operations are manageable when documented and patched |
| Backups | Daily encrypted logical dump off-site; add base backup + WAL archiving if approving <=15 minute RPO | Protect balances and support point-in-time restore; quarterly restoration drills |
| Deployment | CI-built immutable image, staging check, controlled SSH deploy, health checks and rollback | No existing deployment pipeline was found; provider/CI choice remains open |

Better Auth is only a candidate, not pre-approved. Its official docs support Next.js integration, email/password, social OAuth and phone plugin capabilities. Phone login/recovery requires a configured OTP delivery service. If avoiding app-owned authentication operations is more important than self-contained identity control, reconsider full self-hosted Supabase or an approved external identity provider. [Better Auth Next.js](https://better-auth.com/docs/integrations/next), [email/password](https://better-auth.com/docs/authentication/email-password), [OAuth providers](https://better-auth.com/docs/concepts/oauth), [phone plugin](https://better-auth.com/docs/plugins/phone-number)

## Server recommendation

Start with two modest nodes, subject to region/latency and provider approval:

- **Application:** 2 vCPU, 4 GB RAM, 80 GB SSD, Ubuntu LTS, 4 TB/month example transfer.
- **Database:** 4 vCPU, 8 GB RAM, 160 GB SSD/NVMe target, Ubuntu LTS, private network and no public DB port.
- **Backup:** encrypted off-site storage in a separate provider account/location; size after measuring DB and WAL. Do not count local disk or provider snapshots as the only backup.

DigitalOcean Basic examples currently total about **US$72/month** ($24 app + $48 DB) before tax, backup/object storage, monitoring, email/SMS, and operator time. This shared-CPU example is a starting price reference, not a promise of adequate capacity. Use dedicated CPU or a dedicated host only if measured workload, latency, or CPU contention calls for it. Prices were checked on 1 December 2026 at [DigitalOcean Droplet pricing](https://www.digitalocean.com/pricing/droplets). Daily provider Droplet backups are separately listed at 30% of plan price; that is optional convenience and does not replace encrypted off-site DB backups. [Backup pricing](https://docs.digitalocean.com/products/backups/details/pricing/)

Do not choose the provider based on headline price alone. Confirm data location, availability, support, restore workflow, private networking, storage performance, backup terms, taxes, and network egress before purchase. No provider account or server has been created.

## Order, points, and wallet implications

- The application must persist a validated order and item/price snapshot before it returns an order reference and WhatsApp deep link. Idempotency prevents duplicate orders on browser/network retries.
- Points and wallet changes must be server-side, transactional, idempotent and recorded in append-only ledgers. The frontend never posts a requested balance as truth.
- Order cancellation/refund should create compensating ledger entries; policy details remain for business approval.
- If multiple Next.js replicas are introduced, configure shared cache/tag invalidation and deployment consistency as described by Next.js self-hosting guidance; do not assume local disk cache is shared. [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- Review previous phase documents for domain design: [project audit](../project-audit.md), [backend architecture](../backend-architecture.md), [database schema](../database-schema.md), [API specification](../api-specification.md), [security plan](../security-plan.md), [business decisions](../business-decisions-required.md), and [implementation roadmap](../implementation-roadmap.md).

## Tradeoffs and material risks

**Benefits:** small service count; data and business rules remain portable; application controls the order-to-WhatsApp handoff; database can be isolated and scaled independently; no forced Supabase-specific REST or Auth contract.

**Risks:** One Zero Three becomes responsible for OS/database patching, backup and restore drills, secret handling, uptime monitoring, identity-email/SMS deliverability, and incident response. A single database remains a critical failure point until standby/failover is implemented. Daily backups alone can lose up to a day of accepted transactions; decide whether WAL-based recovery and its operating cost are required before launch. Poorly designed ledger mutations can create reconciliation errors even if infrastructure is healthy.

## Future services to install only after approval

1. Linux LTS server(s), Docker Engine and Compose plugin if using containers.
2. PostgreSQL and backup/restore tooling; WAL archiving if selected.
3. Nginx or Caddy with TLS certificate automation.
4. Next.js production image/runtime and a CI/deployment runner.
5. Better Auth and selected PostgreSQL adapter/ORM packages, only after implementation approval.
6. Email SMTP/API and SMS OTP delivery provider, with provider account, region, cost and privacy review.
7. Monitoring/alerting and centralized redacted error logs.
8. Optional object storage only if product assets or backup design requires it; not required for the present app findings.

No package or service is installed by this assessment.

## Decisions needed from the owner

1. Approve Option B, or choose full self-hosted Supabase / a hybrid.
2. Choose VPS provider and data/backup region after legal, latency, support, and availability review.
3. Approve the initial two-node topology and a budget range; decide whether an MVP may temporarily colocate app and DB.
4. Select Drizzle or Prisma based on maintainers’ experience and code review preference.
5. Approve Better Auth as a candidate or select an alternative; decide whether phone OTP is required at launch.
6. Select email and SMS delivery providers and approve sender/verification/recovery policies.
7. Approve RPO/RTO target: daily-only (up to 24h / up to 8h proposed) or WAL-backed (up to 15m / up to 4h proposed), then fund/assign the matching operations.
8. Assign an owner for patching, monitoring alerts, restore drills, security incidents, and admin access review.
9. Define how order status becomes authoritative after WhatsApp handoff and who may update it.
10. Review remaining business decisions in the prior [business decisions register](../business-decisions-required.md), including point conversion, expiry, eligibility, and reversal policies.

## Approval boundary

This assessment ends at documentation. No code, API, database, credentials, Docker service, provider account, server, or production file was changed. Wait for architecture and business approval before implementation planning is turned into code or infrastructure.
