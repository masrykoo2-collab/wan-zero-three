# Final Architecture Decision — One Zero Three

**Prepared:** 1 December 2026  
**Status:** Owner approval required. This is an architecture decision package, not implementation authorization.

## Executive summary

The project is a Next.js 16.4.6 / React 19 / TypeScript 5 App Router storefront. The repository has no database driver, ORM, authentication implementation, API Route Handler, Docker setup, reverse proxy, deployment pipeline, or durable server-side order store. Its current checkout creates a browser-side pending order and can hand off to WhatsApp. It cannot currently establish the durable order, customer, points, wallet, or delivery facts needed by the phase-two system.

**Recommended architecture:** Option B — Next.js App Router server-side Route Handlers, standalone PostgreSQL, application-integrated authentication, private database networking, a reverse proxy with HTTPS, and independently protected backups. Use a two-node app/database topology for production if the owner funds it and assigns a qualified operator. A one-node deployment is acceptable only as an explicitly accepted low-volume pilot with tested off-host backups and a stated downtime/data-loss tolerance.

The proposed ORM (Drizzle or Prisma), auth (Better Auth candidate), VPS provider/region, SMS/email providers, and final recovery targets remain **provisional**. They are not approved merely because they appear in previous infrastructure recommendations.

## Why Option B fits

The current codebase already uses Next.js App Router and same-origin storefront routes, so future Route Handlers can own trusted order, account, points, wallet, and admin operations without adding a second service boundary. PostgreSQL provides transactions, constraints, and durable relational records suitable for immutable order snapshots and append-only ledgers. A private standalone DB limits exposure and lets the app and data store scale or recover independently.

Full self-hosted Supabase is a viable alternative if the owner wants its integrated Auth/REST/Studio/Storage/Realtime feature set and has an operator for the larger Compose stack. It is more service-heavy, and self-hosting transfers patching, DB maintenance, backups, and recovery to the project. Hybrid PostgreSQL + external/Supabase Auth is reasonable only if a specific identity provider or feature justifies the extra trust boundary, integration, and account-migration dependency. It does not remove application authorization work. [Supabase self-hosting overview](https://supabase.com/docs/guides/self-hosting), [Supabase Docker requirements](https://supabase.com/docs/guides/self-hosting/docker)

## Final component responsibilities

| Component | Responsibility | Trust boundary |
|---|---|---|
| Existing Next.js storefront | Presentation, localized Arabic RTL / English LTR experience, customer inputs | Browser values are untrusted; no balance/price/role authority |
| Next.js Route Handlers | Validate requests, establish identity, authorize actions, enforce idempotency/rate limits, invoke domain transactions | Trusted application server; only public business API surface behind proxy |
| Authentication module (candidate Better Auth) | Credentials, verification/recovery, OAuth callbacks, session lifecycle | Server-side session verification; social identity is mapped to local user ID |
| Domain services | Orders, points, wallet, conversion and expiry rules, audit events | All business decisions and amounts calculated server-side |
| PostgreSQL | Durable users/profile references, orders/snapshots, rule versions, ledgers, audit records | Private network; separate least-privilege DB roles |
| Reverse proxy (Caddy or Nginx) | HTTPS, ingress limits, request size/timeouts, proxy headers, basic request throttles | Public 80/443 only; Next.js app port stays private |
| Off-site backup target | Encrypted database backup and WAL retention | Separate credentials and preferably separate account/provider or region |
| Staff/admin workflow | Confirm order, preparation/delivery, policy administration, controlled adjustments | MFA, scoped roles, per-action server authorization, audit trail |
| WhatsApp | Customer communication after successful order commit | Not an order database or proof of message delivery |

## Architecture and network boundaries

```mermaid
flowchart LR
  Customer[Customer browser]
  Staff[Authorized staff/admin<br/>MFA]
  DNS[DNS]
  Proxy[Public reverse proxy<br/>HTTPS / ingress limits]
  App[Next.js App Router<br/>Route Handlers + Auth + Domain]
  DB[(Standalone PostgreSQL<br/>private subnet only)]
  Backup[Off-site encrypted backup<br/>logical dump + base backup/WAL]
  Monitor[Monitoring / alerts / redacted logs]
  CI[CI build and release<br/>immutable artifact]
  WA[WhatsApp]

  Customer --> DNS --> Proxy --> App
  Staff --> Proxy
  App -->|private network / TLS| DB
  DB -->|encrypted upload| Backup
  App --> Monitor
  DB --> Monitor
  Proxy --> Monitor
  CI -->|approved deploy| App
  App -->|only after commit| Customer
  Customer -->|opens returned link| WA
```

The host firewall should expose HTTPS to the proxy and restrict SSH to named operator sources or a VPN/bastion. PostgreSQL must have no public listener. Admin interfaces should be restricted separately. A Docker Compose deployment is appropriate for a small fixed set of services on one host; Compose is not cross-host orchestration, HA, or database failover. The app and database may each use Compose on separate hosts if the operator can maintain it. Next.js recommends a reverse proxy in front of self-hosted Node deployments; multiple app replicas require deliberate shared cache/tag coordination and deployment consistency. [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting)

## Authentication and authorization boundaries

Better Auth is the preferred **candidate for technical validation**, not yet the approved provider. It documents a Next.js integration, email/password, phone-number flows and Google/Facebook OAuth. Phone OTP delivery requires an application callback connected to an SMS provider; email verification/password reset require transactional email delivery. Its Admin plugin provides user-management administration, but it does not define One Zero Three's order, points, wallet, or rule permissions. Those require application-level authorization on every server operation. [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next), [email and password](https://better-auth.com/docs/authentication/email-password), [phone number](https://better-auth.com/docs/plugins/phone-number), [OAuth](https://better-auth.com/docs/concepts/oauth), [Admin plugin](https://better-auth.com/docs/plugins/admin)

Enforce secure cookies, CSRF/Origin protections, verified contact channels, token expiry and one-time recovery, rate limits, explicit OAuth linking policy, and MFA for all staff/admin accounts. Better Auth defaults and plugins require a reviewed production configuration; they are not a complete deployed system. See [authentication and ORM decision](authentication-and-orm-decision.md) and [security/operations](security-and-operations-final.md).

## Order-to-WhatsApp, points, and wallet

The server must validate customer identity/contact data, product IDs, quantity bounds, stock/availability rules and current server-authoritative prices; create a unique order reference; and atomically store the order with immutable product name/SKU/price/currency/quantity/discount/shipping snapshots. Only after the transaction commit does it return the reference and WhatsApp URL. A failed write returns no success handoff. A WhatsApp link opened is not proof that the message was sent. Staff or a specifically approved integration owns later status transitions.

Points and wallet amounts are server-computed and written to append-only ledgers in database transactions with unique idempotency constraints. No client-side balance update is trusted. Reversals are compensating entries; rules are versioned and each transaction snapshots the rule used. Points conversion is in EGP without a fixed rate until approved. Wallet is an internal store balance only; no cash withdrawal or transfer is in scope. See [order, points, and wallet integrity](order-points-wallet-integrity.md).

## Backup model and operating responsibility

For a production system containing customer orders, points and internal wallet transactions, the recommended target is **Plan B: PostgreSQL base backups plus continuous WAL archive**, supplemented by daily encrypted logical dumps for portability. Proposed RPO <=15 minutes and RTO <=4 hours are objectives, not assurances; they are valid only after proving upload lag and restore duration in drills. If there is no qualified database/Linux operator, self-hosted launch is blocked; the owner should evaluate a managed PostgreSQL or managed Supabase operational alternative before relaxing this requirement.

`pg_dump` custom format provides an archive format, not encryption. Encrypt client-side before off-site upload; separate key material from backup data and test actual decryption/restoration. See [backup and recovery](backup-and-recovery-final.md).

## Cost assumptions and risks

Official DigitalOcean list prices checked **1 December 2026** give an example two-node compute subtotal of **US$72/month** (2 vCPU/4 GiB/80 GiB app at $24 + 4 vCPU/8 GiB/160 GiB DB at $48). Daily provider Droplet snapshots add 30% of each Droplet plan, or $21.60 for those two nodes. A Spaces example starts at $5/month and includes 250 GiB storage and 1 TiB outbound transfer. Thus a basic example with those optional backup products is about **$98.60/month**, excluding monitoring beyond included provider metrics, managed log service, email/SMS, tax, support, extra storage/egress and operator time. These are illustrative prices, not a final quote or provider decision. [Droplet pricing](https://www.digitalocean.com/pricing/droplets), [backup pricing](https://docs.digitalocean.com/products/backups/details/pricing/), [Spaces pricing](https://docs.digitalocean.com/products/spaces/details/pricing/)

Main risks: no qualified operator identified; no approved durable order state transition authority; no selected email/SMS/OAuth configuration; daily-only backup can lose up to a day; two hosts still leave PostgreSQL as a primary failure dependency absent standby; and wallet/points are high-integrity records requiring tested reconciliation. Mitigations and approval status are itemized in [owner decision register](owner-decision-register.md) and [readiness checklist](implementation-readiness-checklist.md).

## Prior-document reconciliation

This package preserves, rather than rewrites, previous analysis. It supersedes only provisional conclusions where requirements changed or review found a gap:

1. `backend-architecture.md` recommended managed Supabase Auth/PostgreSQL and Vercel provisionally; that conflicts with the later self-hosting direction and Option B proposal. This package recommends self-hosted Option B, pending owner approval.
2. The old API/architecture discussion anticipated an external commerce order source/webhook for points. The current approved business requirement is to create the order internally before WhatsApp. A future approved upstream integration may update facts later but is not a prerequisite for initial order persistence.
3. Earlier infrastructure backup wording could be read as treating custom-format pg_dump as protected. It is not encryption; this package requires client-side encryption before upload and key separation.
4. Earlier price snapshots (managed Supabase/Vercel or other providers) are historical/provisional and must not be used as the self-hosted cost estimate. This package includes separately verified current provider list prices and exclusions.
5. Product pricing and current stock are local browser/project data today. No server-authoritative price/availability system exists. Before production order acceptance, an owner must define the authoritative product/stock/pricing source and how those snapshots are maintained.

The initial audit remains the source for observed project facts: [project audit](../project-audit.md). Other preserved analysis: [backend architecture](../backend-architecture.md), [database schema](../database-schema.md), [API specification](../api-specification.md), [security plan](../security-plan.md), [business decisions](../business-decisions-required.md), [implementation roadmap](../implementation-roadmap.md), and the [infrastructure assessment](../infrastructure/final-recommendation.md).

## Explicit owner approvals

Approval is required for architecture/provider/topology/budget; ORM/auth and contact channels; phone OTP launch timing; backup mode and RPO/RTO; qualified operations owner; product/stock/price authority; order-status authority/staff roles; conversion/expiry/eligibility/reversal policies; and wallet usage/refund policy. Full register: [owner decision register](owner-decision-register.md).

