# Implementation Readiness Checklist

This checklist describes whether an item is understood, still needs a decision/validation, or blocks implementation. **Nothing below has been implemented or tested in production.**

## Status definitions

- **Ready:** documented project fact or stable design prerequisite is sufficiently clear to enter detailed implementation planning; this does not mean built or tested.
- **Needs owner decision:** owner must select a business policy, vendor, risk target or operating responsibility.
- **Needs technical validation:** implementation-stage proof, compatibility check, security review or restore test is still required.
- **Blocking implementation:** work depending on this item must not start or launch until resolved. A blocking item may also require owner decision or technical validation; the more urgent status is used below.

## Checklist

| Item | Status | Evidence / next gate |
|---|---|---|
| Existing app stack and routing | Ready | Verified: Next.js 16.4.6 App Router, React 19.3.0, TypeScript 5, next-intl; no backend/database/auth implementation found. |
| Option B as target architecture | Needs owner decision | Recommended but not approved; owner may choose self-hosted Supabase or hybrid. |
| Product/price/stock source of truth | Blocking implementation | Current product data and price are local to the frontend; server cannot validate an order authoritatively until owner defines the source and update process. |
| Durable server-side order before WhatsApp | Needs technical validation | Required flow is clear; implement later with commit-before-link, unique reference, immutable snapshots and idempotency. No API exists. |
| WhatsApp send/confirmation semantics | Needs owner decision | Link open cannot prove sent message; owner must define status authority, staff process, abandonment retention/follow-up. No automated integration selected. |
| Order state permissions and audit | Needs owner decision | Define which staff roles confirm, prepare, deliver, cancel and approve full/partial refunds. |
| PostgreSQL provider and region | Needs owner decision | No provider/server chosen or purchased; confirm residency, latency, private networking, support and backup regions. |
| One-host pilot vs two-host production | Needs owner decision | Two-node topology recommended for production; one host has one failure domain and must have explicit risk acceptance. |
| Operations owner and deputy | Blocking implementation | No qualified Linux/PostgreSQL/on-call operator is identified. Do not launch self-hosted production without ownership; consider managed DB/operations if not staffed. |
| Monthly budget | Needs owner decision | Current provider examples only; approve range including compute, snapshots, object storage, email/SMS, monitoring, taxes and human operations. |
| Drizzle or Prisma | Needs owner decision | Team familiarity unknown. Agree maintainer-led practical selection test before installing either. |
| Better Auth or alternative | Needs owner decision | Better Auth is a candidate, not approved. Resolve account schema, OAuth linking, admin MFA, email/phone flows and operational patching. |
| Phone-only user/contact policy | Needs owner decision | Better Auth’s email-required user model and phone signup temporary-email behavior require policy decision; do not silently create false recovery addresses. |
| Email provider and sender domain | Blocking implementation for email auth | Choose transactional provider, DNS owner, delivery/bounce monitoring and budget. |
| SMS/OTP provider and Egypt deliverability | Blocking implementation if phone OTP launches | Choose provider, budget, sender/routing, anti-fraud limits, resend policy, and test delivery. |
| Google/Facebook developer apps | Needs owner decision | Confirm launch providers, app ownership, exact callbacks, privacy/terms and account linking; credentials must be added only later via secret store. |
| Admin roles and MFA | Blocking implementation for admin operations | Define granular permissions and enforce MFA; Better Auth Admin plugin alone is not the store authorization model. |
| ORM transaction/locking behavior | Needs technical validation | Run isolated future prototype for duplicate order, concurrent coupon redemption, atomic ledger/balance write and migrations; compare actual SQL and failure behavior. |
| Points earn eligibility | Needs owner decision | Define qualifying status, timing/hold, calculation base, COD, campaign and refund behavior. No values invented. |
| Points conversion and EGP rounding | Needs owner decision | Set configurable versioned rule, min/max, effective dates, rounding and snapshot behavior. No conversion rate supplied. |
| Points expiry and batches | Needs owner decision | Choose duration, batch spend order, expiry notifications and treatment of existing batches when policy changes. |
| Coupon issue/expiry/anti-guess rules | Needs owner decision | Define code lifetime and customer delivery, while technical design requires CSPRNG, unique digest, one-time redemption and rate limits. |
| Wallet use and refund policy | Needs owner decision | Confirm internal store-only balance, eligible order components, expiry, partial/full refund. Withdrawals/external transfers remain out of scope. |
| Ledger append-only/idempotency constraints | Ready | Required design is documented; actual schema/transactions must be reviewed and concurrency-tested during implementation. |
| Daily-only vs WAL/PITR plan | Needs owner decision | Plan B recommended for production; approve budget, archive owner and restoration targets. |
| RPO/RTO | Needs owner decision | Proposed Plan A <=24h/<=8h or Plan B <=15m/<=4h are untested objectives, not guarantees. |
| Encryption key custody and off-site storage | Blocking implementation | Select tool/KMS, separate account/region, primary/deputy custodians, key recovery and least-privilege upload identity. |
| Restore drill | Blocking launch | Must restore encrypted data to isolated target, verify migrations and ledger/wallet/order reconciliation, and measure actual RPO/RTO. No drill has occurred. |
| Reverse proxy/TLS/firewall/SSH | Needs technical validation | Choose Caddy/Nginx and provider-specific design; configure/test only after approval and operator assignment. |
| CI/build/deploy/rollback | Needs technical validation | No pipeline exists. Select source/deployment provider, secrets flow, staging, health checks, migration/rollback procedure. |
| Monitoring and alert routing | Needs owner decision | Basic provider metrics may be free; app/DB/log tooling and a human alert recipient are not selected. Name who responds. |
| Privacy/retention/legal review | Blocking production PII | Determine Egyptian and cross-border requirements, retention/deletion and hosting region with qualified local counsel. This plan is not legal advice. |
| Security review and abuse testing | Needs technical validation | Test auth/recovery/linking, CSRF, rate limiting, IDOR, webhook replay if added, secrets in bundles, concurrent idempotency and admin authorization. |
| Final package consistency | Ready | Eight documents created in final-approval; local Markdown links and Mermaid fences must pass final documentation QA. |

## Launch blockers summarized

Before implementation begins, owner decisions must resolve architecture, provider/topology/budget, qualified operator, product and price authority, order status authority, auth/contact delivery providers and dependent business policies. Before production launch, an isolated encrypted restore drill, security review, admin MFA/permissions, TLS/network hardening, monitored backup process, retention policy and on-call coverage are mandatory. No production system exists to test today.

## Approval boundary

This checklist is not permission to start implementation. After reviewing the package, the owner must explicitly approve the architecture and the required decisions. Any later implementation phase should first turn approved decisions into testable acceptance criteria and then execute the approved roadmap.

