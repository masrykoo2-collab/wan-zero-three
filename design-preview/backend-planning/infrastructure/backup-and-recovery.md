# Backup and Recovery Plan

**Status:** Proposed targets; owner approval and restore drills are required before launch. No backups or database currently exist in this project.

## Recovery objectives

- **RPO (Recovery Point Objective):** maximum acceptable time window of data loss after a failure.
- **RTO (Recovery Time Objective):** target time to restore service after a failure.

| Operating mode | Proposed RPO | Proposed RTO | What is needed |
|---|---:|---:|---|
| Initial production, daily backup only | Up to 24 hours | Up to 8 hours | Daily backup, off-site copy, documented manual restore, available replacement host |
| Ledger-sensitive target after WAL archive and drills | Up to 15 minutes | Up to 4 hours | Continuous WAL archiving, recent base backup, tested restore automation/runbook, on-call operator |

These are planning targets, not guarantees. The second target is credible only after measuring WAL upload and restore time and completing successful drills. Select final objectives based on business impact and the cost of operating the required standby and storage.

## Backup layers and schedule

1. **Daily logical export:** encrypted PostgreSQL custom-format dump for portability and convenient selective recovery. Run off-host, verify process exit status, record timestamp/database version, checksum, compressed size, and upload result. A logical dump is consistent for concurrent use but is not a substitute for a PITR/WAL plan for production. [PostgreSQL pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)
2. **Physical base backup plus WAL archive:** enable when the approved RPO is tighter than the last daily dump. Keep a base backup and continuously archive WAL to support point-in-time recovery. PostgreSQL documents continuous archiving as the combination of base backups and archived WAL. [PostgreSQL continuous archiving](https://www.postgresql.org/docs/18/continuous-archiving.html)
3. **Off-site copy:** encrypted upload to a different provider account and preferably a different region/location. The app/database host must not be the only place with a backup. Consider immutable/versioned retention if the selected storage supports it.
4. **Provider snapshots:** optional convenience for host recovery, not the only database backup. Snapshots can capture corruption or compromised state and do not replace transaction-consistent database backup/restore testing.

## Proposed retention

- 14 daily recovery points.
- 8 weekly recovery points.
- 12 monthly recovery points, subject to storage budget and applicable retention policy.
- Retain WAL only as long as needed to span the oldest restorable base backup plus the agreed safety window.
- Revisit retention after measuring compressed dump size, daily data change, WAL volume, and restore time. Do not promise a storage cost before those measurements.

As a rough formula, off-site capacity is the sum of retained compressed logical backups (with deduplication/compression behavior measured), plus base backup footprint, plus archived WAL over the retention period, plus growth/headroom. Budget from measured data, not a speculative user count.

## Protecting points and wallet records

Points Ledger and Wallet Transactions are financial-like audit records. They must be append-only through application permissions; corrections should create compensating entries, not edits or deletes. Keep wallet balance changes and ledger inserts in one database transaction, with unique idempotency keys and constraints. Back up the full database including referenced rules and order snapshots. Record backup age and WAL lag, alert on missed schedule, and retain audit evidence of restore drills.

After restoration, run a controlled reconciliation before reopening customer operations:

- Recompute point balance from the ledger for a sample and full population.
- Recompute wallet balance from wallet transactions and compare materialized balances.
- Check that each redeemed coupon has at most one credit event and each reversal references the original operation.
- Compare order references/status snapshots and record any recovery window gaps.
- Preserve the restored copy and operator actions for audit; do not silently overwrite discrepancies.

The precise ledger reconciliation queries and business handling of an uncertain order remain implementation decisions in the prior [database schema](../database-schema.md) and [business decisions](../business-decisions-required.md) documents.

## Restore test and incident procedure

**Before launch:** restore the latest backup to an isolated, access-controlled environment; validate schema/migrations, application connectivity, ledger/wallet reconciliation, and measured restore duration. No customer-facing service should be pointed to this environment.

**Quarterly thereafter and after backup changes:** perform the same restore drill and record operator, backup timestamp, DB version, checksum, duration, reconciliation outcome, and corrective actions. Test a PITR point as well if WAL archiving is enabled.

**Incident sequence:**

1. Declare incident, preserve logs and current disks, restrict write paths if integrity is uncertain.
2. Identify last verified backup and WAL range; estimate data-loss window and notify business owner.
3. Provision clean replacement host/network, patch OS, install approved runtime, and restore into an isolated DB.
4. Run integrity checks and ledger reconciliation; obtain authorized business sign-off.
5. Switch traffic using controlled DNS/proxy change, monitor closely, and preserve failed host for investigation.
6. Record actual RPO/RTO and update runbook/retention.

## Backup security

- Encrypt in transit and at rest; client-side encryption is preferred so storage provider access alone cannot read dumps.
- Keep backup encryption keys separate from backup data and application secrets. Limit key access to named operators, require MFA, and document recovery escrow.
- Use a distinct backup identity with only required write/read/list permissions. Prevent routine app credentials from deleting historical backups.
- Keep retention deletion protected by a separate administrative identity; enable versioning/immutability where available and tested.
- Never upload raw database dumps or logs to public storage or source control. Validate restore commands and never restore production data into an unprotected laptop/development environment.
- Alert on stale backup, failed upload, checksum mismatch, low storage, missing WAL, and failed restore drill.

DigitalOcean lists weekly backups at 20% and daily backups at 30% of Droplet plan price; its backup service is a provider convenience rather than an off-site encrypted logical/PITR plan. Confirm current product-region behavior and price at purchase. [DigitalOcean backup details and pricing](https://docs.digitalocean.com/products/backups/details/pricing/)

