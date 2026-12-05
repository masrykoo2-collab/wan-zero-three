# Infrastructure and Platform Comparison

**Assessment date:** 1 December 2026  
**Scope:** planning only; no infrastructure or production changes were made.

## Current project baseline

The reviewed application is Next.js 16.4.6, React 19.3.0, and TypeScript 5 using the App Router, with next-intl and Tailwind. It currently has no database, ORM, authentication package, API Route Handlers, Docker Compose, reverse proxy, or deployment pipeline. The existing checkout creates a pending order in the browser and can open WhatsApp; it does not durably persist the order first. That must change in a future implementation: a server-side order write must succeed before the browser receives permission to open WhatsApp.

The previous architecture document proposed managed Supabase and Vercel provisionally. The user has since chosen self-hosting as a requirement, so that prior hosting direction is superseded by this comparison. The database, auth product, and server provider remain unapproved.

## Options at a glance

| Option | Main pieces | Operations burden | Fit now |
|---|---|---:|---|
| A. Full self-hosted Supabase | PostgreSQL, Supabase Auth, PostgREST, Kong, Studio, optional Storage/Realtime, Docker Compose; separate Next.js app | High | Good if integrated Supabase features justify operating the full stack |
| B. Standalone PostgreSQL | PostgreSQL, Next.js Route Handlers, ORM, auth in the application, reverse proxy | Medium | Best match for a focused order/account/points/wallet backend |
| C. Hybrid | Standalone PostgreSQL and Next.js backend, plus Supabase Auth or external auth | Medium to high | Useful only if a specific auth feature or provider is selected |

## A. Full self-hosted Supabase

**Shape.** A Compose-managed Supabase stack provides PostgreSQL, Auth, REST via PostgREST, API gateway, Studio, and optional services such as Storage and Realtime. Next.js remains a separate application. Supabase's official self-hosting guide recommends at least 2 CPU cores, 4 GB RAM and 40 GB SSD as a minimum, and 4 cores, 8 GB RAM and 80 GB SSD as a recommended starting point for the Supabase services alone. Extra services and analytics increase that requirement. [Supabase Docker self-hosting guide](https://supabase.com/docs/guides/self-hosting/docker)

**Advantages.** Integrated auth and REST reduce application plumbing; PostgreSQL remains standard; Storage and Realtime can be enabled later. This can speed up common identity and data access features and gives direct control over the host and data location.

**Tradeoffs and risks.** This is a sizable group of services to patch, monitor, back up, secure, and recover. Self-hosting transfers database operations, service availability, upgrade coordination, and incident response to the project owner. The self-hosted version does not include the hosted platform's managed backups/PITR, management API, branching, or advanced managed analytics. HTTPS must be configured separately; Docker Compose and Linux operations experience are required. Enabling unnecessary Storage, Realtime, image processing, or analytics services consumes resources without current project need. [Supabase self-hosting overview](https://supabase.com/docs/guides/self-hosting)

**Assessment.** Medium-high complexity, strong control when operated correctly, and useful built-in product surface. The full stack creates a larger failure and upgrade surface than this project currently needs. It is not the default recommendation for phase two unless built-in Supabase features are explicitly preferred and there is an operator responsible for it.

## B. Standalone PostgreSQL and application backend

**Shape.** PostgreSQL is the durable source of truth. Next.js Route Handlers own domain operations: order creation, coupons, points ledger, wallet transactions, and admin actions. Auth runs in the same application with a maintained library and PostgreSQL adapter. Nginx or Caddy terminates HTTPS and forwards only application traffic.

**Advantages.** Few services, no separate data API gateway, portable PostgreSQL, and direct control over transaction boundaries and permissions. It aligns with the existing Next.js App Router and keeps the required order-before-WhatsApp flow in one application boundary. PostgreSQL can be isolated on a separate private host as traffic and operations mature.

**Tradeoffs and risks.** The team must build and operate the domain APIs, admin authorization, integration tests, backups, alerting, and deploy/rollback process. A self-hosted application does not eliminate the need for email and SMS delivery providers. A single host is a single failure domain until a separate database/standby and recovery plan are in place.

### ORM comparison: Prisma and Drizzle

| Concern | Prisma | Drizzle |
|---|---|---|
| Modeling | Declarative schema and generated typed client; approachable model-oriented workflow | TypeScript schema closely reflects SQL; explicit, SQL-like query composition |
| Transactions | Callback and batch transaction APIs; broad ORM abstractions | Explicit transaction API with nested savepoints; direct SQL remains natural |
| Migrations | Prisma Migrate keeps schema and SQL migration history aligned; generated migrations can be customized | Drizzle Kit generates and applies SQL migrations and can introspect schemas |
| Ledger-specific work | Good developer ergonomics; advanced locking/constraints may use parameterized SQL | More transparent SQL and PostgreSQL-specific behavior; assumes more SQL fluency |
| Operational consideration | Generated client/codegen and runtime engine/configuration should be included in build/deploy checks | Smaller conceptual layer, but application team owns more query and migration detail |

Both support PostgreSQL transactions and migrations; neither makes a points/wallet ledger correct automatically. The ledger still requires immutable entries, unique idempotency constraints, transactional balance updates, and reconciliation. Drizzle documents transaction commit/rollback and savepoints; Prisma documents atomic transactions and customizable SQL migration histories. [Drizzle transactions](https://orm.drizzle.team/docs/transactions), [Drizzle Kit migrations](https://orm.drizzle.team/docs/kit-overview), [Prisma transactions](https://www.prisma.io/docs/orm/fundamentals/transactions), [Prisma Migrate](https://www.prisma.io/docs/orm/v7/prisma-migrate)

**Provisional preference:** Drizzle for transparent PostgreSQL-specific ledger operations if maintainers are comfortable writing SQL-like queries. Choose Prisma instead if the team values its generated model client and already knows Prisma. Team familiarity should decide; no package is installed today.

### Authentication comparison

Better Auth is a candidate for a self-hosted application: its official docs describe a Next.js integration, email/password support, OAuth providers including Google and Facebook, a Drizzle adapter, and a phone-number plugin that relies on an application-provided OTP delivery callback. This makes it a plausible single-app fit, but SMS/email delivery, secure configuration, rate limits, recovery flows, and operational maintenance remain project responsibilities. [Next.js integration](https://better-auth.com/docs/integrations/next), [email/password](https://better-auth.com/docs/authentication/email-password), [OAuth](https://better-auth.com/docs/concepts/oauth), [phone-number plugin](https://better-auth.com/docs/plugins/phone-number), [Drizzle adapter](https://better-auth.com/docs/adapters/drizzle)

Auth.js is also possible for social sign-in, but its Credentials provider intentionally delegates credential verification to custom application logic; it does not provide password persistence, hashing, reset, or rate limiting as a complete credential system. It is therefore less direct for the required phone/email password flows unless paired with a separate trusted identity service. [Auth.js Credentials provider](https://authjs.dev/getting-started/authentication/credentials)

## C. Hybrid: PostgreSQL plus Supabase Auth or external auth

**Advantages.** Keeps business data in standalone PostgreSQL while outsourcing some authentication features. An established external identity provider can reduce password/recovery implementation and might offer mature OAuth operations.

**Tradeoffs and risks.** Adds a trust boundary, provider credentials, webhook/token verification, account linking, outage dependencies, and potentially a second data processor. Self-hosted Supabase Auth is documented as part of the Supabase self-hosted stack; running Auth alone should not be assumed to be a supported, low-maintenance product deployment. External managed auth also means user identity availability and recurring cost depend on the provider. The backend must validate identity tokens server-side and map the stable provider subject to a local user.

**Assessment.** Moderate-high complexity and avoidable coupling until there is a selected provider or a clear need for its features. Do not choose hybrid solely to avoid building application authorization; authorization still belongs to the One Zero Three backend.

## Comparative decision matrix

| Dimension | Full self-hosted Supabase | Standalone PostgreSQL | Hybrid |
|---|---|---|---|
| Complexity | High: multiple services and coordinated upgrades | Medium: one DB plus app operations | Medium-high: app, DB, and identity integration |
| Security | Strong potential, broad attack/patch surface | Strong potential, smaller exposed surface | Strong potential, more trust boundaries |
| Maintenance | Highest; Compose, database, gateway, Auth, optional services | Moderate; app, PostgreSQL, proxy, backups | Moderate-high; adds provider integration and outage handling |
| Performance | Good; internal REST/Auth services add network hops | Good; app connects directly to DB over private network | Good, but identity calls depend on provider latency |
| Reliability | Depends on health of several services and operational skill | Simple to understand; single DB remains critical | Depends on both local backend and identity provider |
| Cost | Server for Supabase plus app, backup storage and operations time | Server(s), off-site backups and delivery services | Server(s), backups, plus possible identity/SMS/email charges |
| Scale | Supabase stack scales, but requires coordinated tuning | PostgreSQL and app can be separated and scaled deliberately | Similar to B plus provider limits/dependencies |
| Provider lock-in | Low-to-moderate data lock-in; Supabase Auth schema/API adds migration work | Lowest; PostgreSQL and app-owned contracts are portable | Higher to chosen identity provider for identity/session migration |

## Self-hosting category and current indicative prices

These are provider list prices checked on **1 December 2026**, before tax, backups, object/block storage, load balancers, email/SMS, and support. They are examples, not a vendor selection or a quote.

| Category | Example | Appropriate use | Indicative price |
|---|---|---|---:|
| VPS / shared cloud VPS | DigitalOcean Basic 2 vCPU, 4 GB, 80 GB SSD, 4 TB transfer | Small production app/DB or a pilot; low-cost and easy to resize | $24/month |
| Cloud VPS | DigitalOcean Basic 4 vCPU, 8 GB, 160 GB SSD, 5 TB transfer | Recommended split app + DB topology with a second 2vCPU/4GB app host | $48 + $24 = $72/month |
| Dedicated CPU cloud VM | DigitalOcean CPU-Optimized examples from $42/month for 2 vCPU/4 GB, with small included disk | Workload needs predictable CPU; add appropriate SSD and backups | From $42/month plus storage |
| Dedicated physical server | Hetzner limited EX44 example, Core i5-13500, 64 GB RAM, 2×512 GB NVMe | Sustained workloads, local disks, and skilled hardware/incident operations | €57.30/month limited offer; availability and VAT/setup terms vary |

### Hosting type differences

- **VPS:** a virtual machine on a host shared with other customers. It is often the lowest-cost route and can be adequate for a modest app, but CPU/storage contention and provider tooling vary. Confirm whether the plan includes private networking, snapshots, console access, backups, and predictable disk performance.
- **Cloud VPS:** still a virtual machine, but typically managed through a cloud control plane with API-based provisioning, resizing, private networks, snapshots, firewalling, and easier automation. These features improve operations; they do not automatically provide high availability or reliable database backups. DigitalOcean Basic is a current cloud-VPS example used for estimates below.
- **Dedicated server:** physical hardware reserved for the customer, often with more RAM/NVMe per dollar under sustained workloads. It requires stronger hardware-failure, replacement, remote-access, and recovery procedures. It can be a poor first production choice if the project has no operator for those responsibilities.

DigitalOcean currently lists a Basic 4 vCPU / 8 GB / 160 GB plan at $48/month and 2 vCPU / 4 GB / 80 GB at $24/month. Its General Purpose dedicated-CPU examples start at $63/month for 2 vCPU / 8 GB, with only 25 GB included disk, so additional storage must be budgeted. Hetzner's cited €57.30 dedicated example is a limited offer; its standard/availability terms differ. These are different products and not directly comparable by price alone.

### Indicative infrastructure subtotal by architecture

| Option | Example monthly compute subtotal | Excludes |
|---|---:|---|
| A. Full self-hosted Supabase + app | About $72: recommended Supabase host 4 vCPU / 8 GB ($48) + app host 2 vCPU / 4 GB ($24) | Off-site backups, extra volumes, monitoring/logging, email/SMS, tax and operations time |
| B. Standalone PostgreSQL + app | About $72: PostgreSQL host 4 vCPU / 8 GB ($48) + app host 2 vCPU / 4 GB ($24) | Same exclusions; add a standby only if approved and budgeted |
| C. Hybrid + app and PostgreSQL | About $72 local compute subtotal, plus any identity provider charge | Provider/auth usage pricing, email/SMS delivery, backups, tax and operations time |

The A/B compute subtotal happens to match in this example, but does not imply similar complexity: Supabase includes multiple services in its host. Option C's external identity cost is intentionally unspecified because no provider or plan has been selected. Do not present these subtotals as total cost of ownership.

Official current price references: [DigitalOcean Droplet pricing](https://www.digitalocean.com/pricing/droplets), [Hetzner price adjustment and examples effective 15 June 2026](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/). Dedicated hardware is not inherently more available: hardware failure, remote hands, network, and backup design matter.

## Recommendation and links

Proceed to detailed design with **Option B: standalone PostgreSQL, Next.js Route Handlers, and one application-integrated auth solution**, subject to owner approval. This minimizes service count and makes the durable-order-before-WhatsApp boundary straightforward. Use a separate PostgreSQL host for recommended production resilience, but start on modest resources and scale using observed memory, CPU, connection, latency, disk, and backup metrics. See [server requirements](server-requirements.md), [deployment architecture](deployment-architecture.md), [backup and recovery](backup-and-recovery.md), [security](infrastructure-security.md), and [final recommendation](final-recommendation.md).

