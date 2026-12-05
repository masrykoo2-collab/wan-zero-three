# Server Requirements

**Assessment date:** 1 December 2026. Resource sizing is an initial planning range, not a capacity guarantee; actual traffic, catalog size, image delivery, retention, and team operating capacity are unknown.

## Sizing assumptions

- Next.js is a Node.js application using the App Router; it is not a static export. The current project uses cache components and has no shared cache service configured.
- Production builds should be created in CI and deployed as immutable artifacts/images, rather than compiling on a small production host.
- Order, account, points, and wallet data require PostgreSQL durability. Public requests must not connect directly to PostgreSQL.
- The baseline recommendation is standalone PostgreSQL. Full Supabase requirements are called out separately because its services run in addition to Next.js.
- Reserve disk headroom for OS updates, logs, PostgreSQL WAL, migrations, temporary files, and backup staging. Off-site storage is a separate service.

## Three deployment profiles

| Profile | Next.js application | PostgreSQL | Total indicative compute topology |
|---|---|---|---|
| Minimal Production | 2 vCPU, 4 GB RAM, 80 GB SSD, 4 TB/month; app and DB colocated only for pilot/low volume | Shares host: reserve roughly 1–2 GB RAM and 30–40 GB DB volume, with measured limits and disk alerts | One 2 vCPU / 4 GB / 80 GB host |
| Recommended Production | 2 vCPU, 4 GB RAM, 80 GB SSD, 4 TB/month | Separate 4 vCPU, 8 GB RAM, 160 GB SSD/NVMe target, 5 TB/month; private network only | Two hosts, 6 vCPU / 12 GB total |
| Growth / Future Expansion | Two app nodes, each 4 vCPU, 8 GB RAM, 160 GB SSD, 5 TB/month, behind a load balancer | Separate database primary: 8 vCPU, 16 GB RAM, 320 GB NVMe; standby sized to match the primary if failover is required | App pair plus DB primary/standby; add capacity from measured workload |

Bandwidth figures are example plan allowances, not predictions. Image/CDN delivery, WhatsApp traffic, and offsite backup egress can change usage. Minimal Production has a single failure domain and should not be treated as high availability.

## Component requirements by profile

| Requirement | Minimal Production | Recommended Production | Growth / Future Expansion |
|---|---|---|---|
| Operating system | Ubuntu Server 24.04 LTS or another supported Linux LTS chosen by operations owner | Same LTS family on both nodes for consistent patching | Same supported LTS; staged patch rollout across nodes |
| Container runtime | Docker Engine + Compose plugin, pinned versions | Docker Engine + Compose plugin on app and DB hosts, or DB managed directly as a Linux service | Compose per host; do not treat Compose as a cluster manager; use orchestrator only if operations justify it |
| Next.js | Node.js version compatible with the project’s pinned Next.js runtime; production Node server/container | Same, one immutable image/build deployed to app node | Identical immutable build on both replicas; load balancer and shared cache/tag coordination if needed |
| PostgreSQL | Supported PostgreSQL release, local encrypted volume, private/local socket or internal network | Supported PostgreSQL release, separate host, private subnet, encrypted volume, connection limits/pooling | Primary plus tested standby/failover design, WAL archiving/PITR, query and connection monitoring |
| Reverse proxy | Caddy or Nginx on host or a small proxy container | Caddy or Nginx at public ingress; app/DB private | Load balancer or redundant ingress; health checks and proxy buffering configured for Next streaming |
| Backup storage | Separate off-site encrypted object/storage bucket; do not count source disk as backup | Off-site independent account/location; capacity based on DB size, WAL rate, retention | Off-site versioned/immutable storage plus restore environment and WAL archive capacity |
| Estimated provider cost example | DigitalOcean Basic 2vCPU/4GB/80GB: $24/month | DO Basic app 2vCPU/4GB/80GB ($24) + DB 4vCPU/8GB/160GB ($48): about $72/month | Illustrative DO Basic app pair ($48 × 2) + DB 8vCPU/16GB/320GB ($96): about $192/month; shared CPU is not a dedicated DB recommendation |

Prices are official list examples checked 1 December 2026 and exclude tax, storage/backup services, load balancer, monitoring, email/SMS, and operator time. For a production database under sustained load, consider dedicated CPU or a dedicated server only after measurement. [DigitalOcean Droplet pricing](https://www.digitalocean.com/pricing/droplets). Dedicated CPU sizes may include less disk, so quote compute and storage separately.

## Supabase capacity if Option A is chosen

The Supabase services need their own host in addition to the Next.js application. The official guide lists 2 cores / 4 GB / 40 GB SSD as minimum and 4 cores / 8 GB / 80 GB SSD as recommended for the self-hosted Supabase stack. This does not include the app server, and resource use rises when enabling services such as Realtime, Storage/image processing, or Logs/Analytics. Supabase can be trimmed to remove unneeded services, but each removal should be documented and verified during upgrades. [Supabase Docker self-hosting guide](https://supabase.com/docs/guides/self-hosting/docker)

| Role | Initial range |
|---|---|
| Next.js app | 2 vCPU / 4 GB / 80 GB SSD, separate from Supabase |
| Supabase services | 4 vCPU / 8 GB / 80 GB SSD starting recommendation |
| Supabase/PostgreSQL data volume | Separate mounted volume sized from measured DB plus WAL and growth headroom; 80 GB is the guide’s general server recommendation, not a promise about data capacity |
| Backups | Independent encrypted off-site storage; budget based on base backup, WAL, compression, and retention |

## When to separate PostgreSQL

Separate the database when any of these applies: the app and database compete for memory/CPU; deploy/restart work threatens database availability; backups or maintenance cause app impact; database disk/WAL requires independent scaling; resource isolation is part of the security plan; or recovery objectives require a standby. Separation is recommended for the initial production topology because ledger and wallet correctness depend on durable, isolated database operations. A single-host pilot can be cheaper but must have acknowledged downtime and tested off-host backups.

## Growth caveats

The Next.js self-hosting guide states that local cache is suitable for a single persistent instance. Multiple replicas need shared cache/tag invalidation coordination, the same build and deployment ID, and consistent Server Action encryption configuration if Server Actions are introduced. The project currently has no configured shared cache service. Add horizontal replicas only with a tested cache, session, health-check, rollout, and rollback design. [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)

