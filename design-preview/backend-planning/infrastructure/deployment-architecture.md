# Deployment Architecture

This document describes a proposed production shape only. No Compose files, server, APIs, database, or deployment configuration have been created.

## Proposed architecture

Use a small public ingress/reverse proxy, one or more private Next.js app instances, and a separately network-isolated PostgreSQL server. Keep authentication and One Zero Three business operations in the Next.js server boundary. Order creation must commit before the app returns the WhatsApp URL/reference. WhatsApp remains the communication channel, not the order database.

```mermaid
flowchart LR
  Customer[Customer browser]
  DNS[DNS]
  Proxy[Reverse proxy<br/>HTTPS / rate limits]
  App[Next.js 16 App Router<br/>Route Handlers + Auth]
  DB[(PostgreSQL<br/>private network)]
  Backup[Encrypted off-site backups<br/>base dumps + WAL archive]
  Monitor[Monitoring and alerting]
  CI[CI pipeline<br/>build, checks, signed image]
  Admin[Restricted admin access<br/>MFA / VPN or allowlist]
  WA[WhatsApp]

  Customer --> DNS --> Proxy --> App
  Admin --> Proxy
  App -->|TLS/private network; least privilege| DB
  DB -->|scheduled backup + WAL| Backup
  App --> Monitor
  DB --> Monitor
  Proxy --> Monitor
  CI -->|immutable release + controlled deploy| App
  App -->|after committed order response| Customer
  Customer -->|opens provided link| WA
```

## Request flow and order durability

1. The browser submits an order request to a future server-side endpoint.
2. The server validates the payload, loads authoritative item/price information, applies authorization and abuse controls, and enforces an idempotency key.
3. A PostgreSQL transaction writes the order and its immutable item/price snapshot and commits.
4. Only after commit does the server return a reference and WhatsApp deep link. If the database write fails, no WhatsApp link is returned as a successful order action; the UI explains retry safely using the same idempotency key.
5. The browser opens WhatsApp with the reference. This handoff does not prove that a message was sent or accepted.
6. A trusted staff/admin workflow or a later approved integration updates order status. Do not infer status from a browser redirect or WhatsApp link.

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js server
  participant P as PostgreSQL
  participant W as WhatsApp
  B->>N: Create order + idempotency key
  N->>N: Validate identity, items, current price, policy
  N->>P: Transaction: order + item snapshots
  P-->>N: Commit confirmed
  N-->>B: Order reference + WhatsApp URL
  B->>W: Open chat with reference
  Note over W,P: WhatsApp message delivery is not an order-state source
```

## Service and network boundaries

| Service | Exposure | Notes |
|---|---|---|
| DNS | Public | Point only to chosen ingress; keep provider account protected with MFA |
| Reverse proxy | Public ports 80/443 | Redirect HTTP to HTTPS, manage certificates, set body/time limits and security headers, apply request limits; configure streaming without response buffering where needed |
| Next.js | Private container/network | Do not expose the Node port directly; run the production server, health checks and graceful restart |
| PostgreSQL | Private subnet only | No public database listener; only application and controlled admin/backup paths allowed |
| Backup target | Outbound encrypted connection | Separate account/credentials; never rely on snapshots on the same host alone |
| Admin surface | Restricted | MFA; VPN or allowlist where practical; audit privileged activity |

For initial self-hosting, Docker Compose is appropriate for a small number of services on one host, but it does not provide multi-host orchestration or automatic failover. Pin images to reviewed versions, define health checks, persistent volumes, restart policy and resource limits. Use Compose independently on app and database hosts if containerizing PostgreSQL; keep the DB network private. Do not expose Docker socket or admin dashboards to the public Internet.

Next.js recommends putting a reverse proxy in front of a self-hosted server to handle malformed requests, payload limits, rate limiting, and other security concerns. Next.js can run using Node.js or Docker. With multiple instances, shared cache/tag coordination and deployment consistency need explicit configuration. [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)

## Deployment pipeline

1. On each approved change, CI runs the project checks already defined in package scripts and builds a production artifact/image using the committed lockfile.
2. Scan dependencies and the image, generate an SBOM, and attach a unique immutable release tag. Never bake credentials into the image.
3. Deploy to staging first; apply backward-compatible schema changes and run smoke checks.
4. Take/verify a pre-deploy backup for migrations affecting ledger, wallet, or order data.
5. Deploy to production by immutable tag. Run expand/migrate/contract database migrations separately from web startup when feasible.
6. Check health, error rate, login, durable order creation/idempotency and WhatsApp link handoff. Roll back app image if needed; database rollback requires a forward fix or an approved tested restore, not a blind destructive migration rollback.

The current repository has package scripts for development, build/start, lint, typecheck, unit tests, and e2e tests, but no observed Docker, reverse proxy, CI, or deployment setup. Select a CI provider only after the project owner chooses source hosting and deployment access controls.

## Monitoring and recovery operations

Monitor host CPU, RAM, disk/inodes, network, container restarts, HTTPS expiry and uptime; PostgreSQL connection saturation, locks, slow queries, replication/WAL lag, backup age/failure, and free disk; application HTTP errors, auth failures, order-write failures, idempotency conflicts, and latency. Send alerts to a named operational owner. Centralize logs with redaction of passwords, tokens, OTPs, full payment/identity data, and secret-bearing URLs.

Keep a runbook for: deploy rollback, DB unreachable, disk pressure, failed backup, suspected credential compromise, lost host, and ledger reconciliation. Recovery procedures and targets are defined in [backup and recovery](backup-and-recovery.md); security controls are in [infrastructure security](infrastructure-security.md).

