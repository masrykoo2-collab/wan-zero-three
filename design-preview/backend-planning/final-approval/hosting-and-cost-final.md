# Hosting and Cost Review — Final Approval

**Price check date:** 1 December 2026. Currency: USD unless stated. All amounts are provider list-price examples before tax and must be rechecked at checkout in the selected region. This is not purchasing approval.

## Are the proposed specifications justified?

No request volume, customer count, database size, image egress, or concurrency target is known, so the sizes cannot be claimed as load-derived. They are conservative starting points rather than a performance guarantee:

- **Application node 2 vCPU / 4 GiB / 80 GiB SSD:** reasonable starter for one Node.js Next production instance, proxy, system overhead and logs when builds run in CI. Monitor memory, CPU, disk and request latency; avoid memory-heavy builds on the host.
- **Database node 4 vCPU / 8 GiB / 160 GiB SSD/NVMe:** reasonable modest starting target for a small PostgreSQL workload with isolated memory and WAL/storage headroom. Current DB size and write rate are unknown. Disk IOPS/latency and retained WAL can matter more than raw capacity; measure before assuming adequacy.
- These are separated because the ledger and order store are durable data and should not compete with app restarts/builds. A one-host pilot is cheaper but creates one shared failure domain and makes data backup/recovery more critical.

## Current official example rates

DigitalOcean's current pricing table lists Basic 2 vCPU / 4 GiB / 80 GiB SSD / 4,000 GiB transfer for $24/month; Basic 4 vCPU / 8 GiB / 160 GiB / 5,000 GiB for $48/month; Basic 8 vCPU / 16 GiB / 320 GiB / 6,000 GiB for $96/month. Basic CPU is shared/bursty, not a dedicated-CPU performance promise. A General Purpose dedicated-CPU 2 vCPU / 8 GiB example is $63/month but includes only 25 GiB disk; the CPU-Optimized 8 vCPU / 16 GiB example is $168/month with 100 GiB disk. [DigitalOcean Droplet pricing](https://www.digitalocean.com/pricing/droplets)

The price page was retrieved on 1 December 2026 and states per-second billing effective 1 January 2026. DigitalOcean daily Droplet backup pricing is listed as 30% of Droplet plan price; weekly is 20%. These are provider disk-image backups, not a complete encrypted database backup/PITR strategy. [DigitalOcean backup pricing](https://docs.digitalocean.com/products/backups/details/pricing/)

For off-site object storage illustration, DigitalOcean Spaces lists $5/month including 250 GiB storage and 1,024 GiB outbound transfer, then $0.02/GiB/month for additional standard storage. Actual database/WAL retention volume is unknown; this is a capacity allowance, not a known-fit estimate. [Spaces pricing](https://docs.digitalocean.com/products/spaces/details/pricing/)

Basic DigitalOcean Monitoring is listed as free/opt-in; it covers Droplet resource metrics and alerts, not full application error tracking, PostgreSQL query monitoring, log retention, or on-call response. Those costs are unknown until a tool/provider and retention are selected. [Monitoring pricing](https://docs.digitalocean.com/products/monitoring/details/pricing/)

The previous infrastructure document cited a €57.30/month limited EX44 dedicated-server offer. I could verify from Hetzner's current official configurator that EX44 is a limited-availability configuration with i5-13500, 64 GiB RAM and 2×512 GB NVMe, but could not independently retrieve/verify that exact current price during this review. It is excluded from all totals and must not be used as a current quote. [EX44 configurator](https://www.hetzner.com/dedicated-rootserver/ex44/konfigurator/). No EUR/USD conversion is applied.

## Topology and monthly operating cost examples

| Topology | Example size | Compute subtotal | Known optional services | Known-example subtotal | Operations and failure profile |
|---|---|---:|---|---:|---|
| **One-server MVP/pilot** | One Basic 2 vCPU / 4 GiB / 80 GiB host runs proxy, Next.js and PostgreSQL | $24 | Daily provider disk backup $7.20; Spaces off-site storage $5 | **About $36.20/month**, assuming both example backup products | Lowest cost and simplest topology; app/DB compete for memory and disk; one host failure takes the entire service offline. A DB backup and isolated restore drill remain mandatory. Use only with explicit pilot risk acceptance. |
| **Two-server production (recommended start)** | App 2 vCPU / 4 GiB / 80 GiB at $24; DB 4 vCPU / 8 GiB / 160 GiB at $48 | $72 | Daily provider backups $7.20 + $14.40; Spaces $5 | **About $98.60/month** | DB isolated from app deploys and public ingress; still one DB primary and no automatic failover. Two machines require more patching/firewall/private network discipline. Better initial data isolation and recovery. |
| **Future growth example** | Two app nodes each 4 vCPU / 8 GiB / 160 GiB ($48 each); DB primary and matched standby each 8 vCPU / 16 GiB / 320 GiB ($96 each); one regional LB | $288 | Daily backups $86.40; Spaces $5; LB $12 | **About $391.40/month** | Illustrative lower-bound using shared Basic CPU examples for price arithmetic. A real write-heavy DB might need dedicated CPU, more/independent disk, HA orchestration and higher cost. Requires replica cache coherence, DB failover/recovery design, LB health checks, and an on-call operator. |

DigitalOcean regional load balancers list from $12/month per node. [Load balancer pricing](https://docs.digitalocean.com/products/networking/load-balancers/details/pricing/). Monthly provider monitoring is $0 under the cited basic monitoring product, but no full APM/centralized logging product is included in the totals.

For a self-hosted Supabase alternative, the official guide recommends 4 cores / 8 GB / 80 GB for the Supabase services alone. On the cited DigitalOcean Basic price list, the nearest 4 vCPU / 8 GiB / 160 GiB host is $48; with the separate $24 app host the example compute subtotal is again $72/month, before the same backup/monitoring/operations costs. This price parity does not imply operational parity: that host runs multiple Supabase services rather than standalone PostgreSQL. Hybrid retains the roughly $72 local-compute example and adds any external identity provider fees, which cannot be priced until a provider is selected. [Supabase self-hosting requirements](https://supabase.com/docs/guides/self-hosting/docker)

**Estimated total operating cost is not the same as compute subtotal.** Tables show the compute subtotal plus specific optional DigitalOcean example backup/storage/ingress products. They omit taxes, backup overages, extra volumes, database WAL storage/egress, DNS/domain, external monitoring/error logging, transactional email, SMS OTP, OAuth provider costs if any, paid support, staffing/on-call, and costs caused by data residency or cross-region transfer. Email/SMS and off-site retention cost cannot be estimated honestly before provider, volume and retention are known. Spaces is same-vendor storage in this example; for provider-account compromise resilience, choose a separate storage account and preferably a separate provider/region, then obtain its current quote.

## Alternative hosting classes

- **Generic VPS:** lower cost/straightforward VM, but features, disk performance, private networking, backups and support differ by vendor. Do not assume snapshots equal DB-aware backup.
- **Cloud VPS (DigitalOcean Droplet/Lightsail class):** virtualized self-managed server with control plane, API, network and resize options. It is operationally simple relative to hardware procurement, but not automatically HA or managed PostgreSQL. AWS Lightsail official plans surfaced $24/month for Linux/Unix 2 vCPU / 4 GB / 80 GB / 4 TB. AWS bundled CPU burst behavior and regional terms should be checked for the chosen plan. [AWS Lightsail pricing](https://aws.amazon.com/lightsail/pricing/)
- **Dedicated physical server:** fixed hardware and often high RAM/NVMe per euro, but requires hardware replacement planning, out-of-band access, tested off-host backups and operator skill. Hetzner limited offer is promotional/availability-dependent and is not used for the recommended budget.

## Recommendation and upgrade path

Choose a two-node topology for production only after the owner approves provider, region, budget and named operations owner. Start with the above modest specs, build/deploy immutable app images via CI, and review measurements after real staging/early production operation. Upgrade app CPU/RAM independently of DB. Add app replicas and an LB only when availability or measured request load requires them. Add a PostgreSQL standby/PITR only with tested replication promotion, WAL retention, restore, and split-brain prevention. Do not buy a server based only on this document.

If no qualified Linux/PostgreSQL operator is available, the two-node self-managed design is a **launch blocker**. The owner should evaluate managed PostgreSQL (with explicit backup/PITR/SLA/region) or managed Supabase Auth/Postgres; this changes the current self-hosting preference and requires explicit owner approval and revised pricing.

