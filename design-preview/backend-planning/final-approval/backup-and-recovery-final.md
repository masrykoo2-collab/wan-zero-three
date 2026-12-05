# Backup and Recovery — Final Decision

**Status:** Plan B is recommended for production, subject to owner approval, named operator and successful restore drills. No database or backup currently exists.

## Targets

RPO (Recovery Point Objective) is the maximum acceptable time window of data loss after an incident. RTO (Recovery Time Objective) is the target elapsed time to restore service.

| Plan | Components | Proposed RPO | Proposed RTO | Monthly cost treatment |
|---|---|---:|---:|---|
| **A — Daily encrypted backup** | Daily PostgreSQL logical dump; client-side encrypt before upload; independent off-site copy; retention and restore drill | Up to 24 hours | Up to 8 hours | Requires backup compute/storage and an available restore target. Provider snapshots are separate convenience, not a DB backup. Storage depends on actual dump size and retention. |
| **B — WAL-based recovery (recommended)** | Regular physical base backups + continuous WAL archive to encrypted off-site storage; PITR tests; daily logical export as portable secondary copy | Up to 15 minutes | Up to 4 hours | Higher storage/egress and operations cost: retain base backup plus all needed WAL segments, monitor archive lag, maintain restore tooling and operator coverage. Exact amount cannot be priced before data/change volume and provider/location selection. |

These are planning objectives, not guarantees. A backup is only useful if complete, decryptable, compatible with the target PostgreSQL release, and restored within the target. A WAL RPO <=15 minutes requires successful archive upload/verification comfortably within that window. An RTO <=4 hours requires replacement compute, keys, DNS/proxy access and the restore workflow to be ready and drilled.

## Recommendation for customer orders, points and wallet

Select **Plan B for production** because accepted order records and append-only points/wallet transactions have integrity and customer-support consequences. Keep Plan A as a fallback only if the owner explicitly accepts up to 24 hours of loss and up to 8 hours of recovery time for a clearly bounded pilot. Do not downgrade silently after launch. WAL-based restore also does not prevent logical mistakes or malicious writes; retain clean/versioned backups and audit events.

PostgreSQL's guidance describes continuous archiving as a base backup plus archived WAL, enabling recovery by replaying logs. It is more complex to administer than simpler approaches. `pg_dump` creates a consistent export and archive/custom format supports flexible restore, but PostgreSQL notes it is generally not the right choice by itself for regular production backups except simple cases. [Continuous archiving and PITR](https://www.postgresql.org/docs/18/continuous-archiving.html), [pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)

## Encryption before off-site upload

Custom format is an archive format; **it does not encrypt data**. Use a documented client-side process:

1. Run the backup job with a dedicated read-only/backup PostgreSQL identity from a protected host. Create a consistent logical dump and/or physical base backup; record DB version, UTC time, backup type, range and exit status.
2. Encrypt the artifact locally before it leaves the host. Select and pin an approved tool and cipher suite during implementation. A practical key-separation pattern is public-key encryption (for example, age recipient encryption): the backup host has only the public recipient key; the private identity is stored separately in an encrypted offline vault or approved KMS, with named recovery custodians and tested escrow. Alternatively, use client-side envelope encryption with a KMS whose account and access are separate from the backup object account.
3. Compute a checksum for the ciphertext and a non-sensitive manifest. Do not include credentials, OTPs, personal data, or plaintext dump excerpts in the manifest or logs.
4. Upload only the encrypted artifact over TLS to a private bucket using a dedicated least-privilege backup identity. Restrict deletion/retention changes to a separate administrative identity. Keep storage in a separate account and preferably a different provider or region from production.
5. Verify object size/checksum and upload completion. Remove temporary plaintext according to a controlled secure-temp procedure; restrict the job directory and avoid shell command lines that expose secrets.
6. During a restore drill, retrieve ciphertext, verify its checksum, obtain decrypt authorization separately, decrypt only to an isolated protected restore environment, and run the restore/reconciliation checks below. Measure the time and record the result.

The precise encryption tool/KMS and off-site storage vendor are not selected. Do not put encryption private keys in the same bucket, server, source repository, image, or environment file as the encrypted backups.

## Backup schedule and retention proposal

### Plan A

- One encrypted logical backup each day; alert if a successful off-site copy is older than 24 hours.
- Retain 14 daily, 8 weekly and 12 monthly points as an initial proposal. Owner approval and actual storage cost required.
- Keep one backup copy in a separately administered account/location. Add provider VM snapshots only as a fast host rebuild convenience.

### Plan B

- Take a physical base backup on a cadence determined by restore-duration measurements; initially assess weekly, but do not treat that cadence as a fixed requirement if the DB grows or restore time becomes too long.
- Archive WAL continuously; monitor last successful segment, archive lag, missing segments, bucket capacity and upload failures. Alert when lag approaches the 15-minute RPO boundary.
- Retain WAL covering the oldest retained base backup plus an agreed safety window. Prune only after validating a complete newer restore chain.
- Retain 14 daily logical exports as an additional portable recovery path; apply the same encryption and off-site controls.

Storage is calculated from measured compressed base/logical backup size, WAL generation/change rate, retention, and growth/headroom. Current DB size and WAL rate are unknown, so no storage-cost total is asserted. DigitalOcean Spaces provides one vendor example at $5/month for 250 GiB with additional standard storage at $0.02/GiB/month; this could be too little or adequate depending on actual retention. Same-provider storage is not an independent-provider disaster copy. [Official Spaces pricing](https://docs.digitalocean.com/products/spaces/details/pricing/)

## Restore test procedure

**Before launch and quarterly thereafter:**

1. Choose a recent backup chain and record its UTC time, checksum, DB version, base backup and WAL coverage.
2. Provision a clean isolated Linux/PostgreSQL restore target, not reachable by customer traffic. Retrieve and decrypt under dual-control if possible.
3. Restore the base backup and replay WAL to a selected timestamp; separately test a logical dump restore at least once. Capture command output and duration without exposing secrets.
4. Apply/verify the matching committed migrations and validate extension/version compatibility.
5. Run database integrity and application smoke checks using synthetic/test access. Do not copy production data to an unprotected workstation or public CI job.
6. Reconcile: (a) recompute point balances from Points Ledger and compare the snapshot/materialized balance; (b) recompute EGP wallet balances from Wallet Transactions and compare stored balances; (c) verify one credit per eligible order/coupon; (d) ensure every reversal points to one original event and is applied once; (e) compare durable order references, item/price snapshots and status/audit history; (f) account for all transactions after the PITR target as intentionally absent or replayed according to incident decision.
7. Measure actual RPO from latest archived commit and actual RTO from incident start to validated service readiness. Record pass/fail, gaps and remediation owner.
8. Keep the restore environment isolated, then securely remove data according to approved retention rules.

## Incident recovery outline

Declare incident; restrict writes if ledger integrity is uncertain; preserve evidence; select the last verified backup/WAL range; provision a clean target; restore and reconcile; obtain authorized business sign-off; route traffic through controlled proxy/DNS changes; monitor and preserve the failed host for investigation. Document actual recovery times and customer-visible order/points/wallet reconciliation. Do not roll the live system backward or edit ledger entries to hide gaps.

## Decision required

Owner must approve Plan A or Plan B, numerical targets, retention, storage region/provider/account, encryption/key custodian, backup operator and restore-test frequency. Plan B is recommended; without an operator accountable for archive monitoring and recovery, self-hosted production is blocked. See [decision register](owner-decision-register.md) and [readiness checklist](implementation-readiness-checklist.md).

