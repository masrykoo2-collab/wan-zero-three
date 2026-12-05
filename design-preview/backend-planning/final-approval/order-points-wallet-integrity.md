# Order, Points, and Wallet Integrity

**Status:** Required domain behavior for later implementation. No API, schema, transaction or integration is created by this document.

## Order must be durable before WhatsApp handoff

```mermaid
sequenceDiagram
  actor C as Customer
  participant UI as Storefront
  participant API as Next.js server
  participant DB as PostgreSQL
  participant Staff as Authorized staff
  participant WA as WhatsApp
  C->>UI: Submit checkout + idempotency key
  UI->>API: Checkout request
  API->>API: Validate session/contact, products, quantities and authoritative prices
  API->>DB: Transaction: order + immutable item/price/quantity snapshots + audit event
  DB-->>API: Commit confirmed
  API-->>UI: Order reference + WhatsApp URL
  UI->>WA: Open conversation with order reference
  Note over UI,WA: Link open does not prove a message was sent
  Staff->>DB: Record authorized received/confirmed/prepared/delivered/cancel/refund transition
  DB->>DB: On eligible delivered event, credit points exactly once
```

1. Customer submits checkout. Browser validation is only convenience.
2. Server authenticates the customer if the approved checkout policy requires login; validates contact/address and each product ID, quantity, sale/availability, shipping and discount inputs. It reloads current authoritative prices and stock server-side. Today the project has local catalog data and no server product/stock authority; defining the source is a blocker before paid/confirmed order acceptance.
3. Server creates a unique, non-guessable order reference and writes an order plus immutable product/SKU/name/unit-price/currency/quantity/discount/shipping/total snapshots in one database transaction. The server computes all totals in EGP minor units using the approved rounding policy.
4. Database commit must succeed before the server returns a success response containing the reference and WhatsApp deep link. If the commit fails, do not return a usable “order placed” response/link. Show retry guidance and reuse the same idempotency key.
5. Browser opens WhatsApp. The link may be opened, blocked, abandoned or sent to a device without WhatsApp. Record at most a best-effort link-issued/click event; never mark a message sent or order confirmed because the URL was generated/opened.
6. If WhatsApp opens but the customer never sends the message, the durable order stays in a clearly named unconfirmed/contact-pending state. It receives no points. A business-approved expiry/follow-up policy decides whether it remains, is cancelled by staff/system, or is retained for support; do not silently delete it.
7. Authorized staff record that the customer message was received and then confirm, prepare, deliver, cancel, or refund. An external integration may do so only after the owner selects and approves that provider and its signed webhook/authentication contract. No automated WhatsApp integration is assumed.
8. Points eligibility is evaluated only after the approved qualifying event (recommended candidate: delivery confirmed, subject to policy) and any hold/return period defined by the owner. Credit one earning event exactly once.

## Status model and proof

| Business fact | Meaning | Evidence/authority |
|---|---|---|
| Order created | Server transaction committed the order | Database commit and immutable initial status event |
| WhatsApp link issued/open attempt | Server returned a link and/or browser attempted navigation | Best-effort telemetry only; not proof of conversation or message |
| Customer message received | Store staff actually observed inbound message | Authorized staff records acknowledgement; retain reference/evidence metadata, not chat content unless approved |
| Order confirmed by store | Staff accepted items/address/availability and customer intent | Authorized staff transition and audit entry |
| Order prepared | Store marks fulfillment preparation complete | Authorized staff transition |
| Order delivered | Delivery confirmed under chosen source-of-truth policy | Authorized delivery confirmation or later approved provider event |
| Order cancelled | Authorized cancellation before/after fulfillment according to policy | Actor, reason category, timestamp and original state audited |
| Order refunded | Authorized full/partial return/refund event | Approved return/refund authority; amount and source reference audited |

These are distinct events, not interchangeable aliases. Status transition rules must define valid previous/next state, permitted role, whether a transition is reversible, and required evidence. A refund can be partial; a separate amount and reversal event should preserve the original. A staff click is not proof of courier delivery unless that staff workflow is the approved source of truth.

## Idempotency and duplicates

- Require an opaque idempotency key for order submission, scoped to customer/session and operation. Persist key plus canonical request fingerprint and resulting order reference under a unique database constraint.
- A retry using the same key and same payload returns the original order receipt/link without creating another order. Same key with a different payload returns a conflict; customer must deliberately create a new intent/key.
- If the client loses the response after commit, retry with the same key. If WhatsApp was opened twice, that does not create another order.
- Unique constraint on the commerce source/external event ID protects webhook replay if a provider is later approved. Unique constraint on the order-eligibility points event ensures credit is one-time.
- Exactly-once behavior is implemented as at-least-once request delivery plus durable idempotency/uniqueness and transaction semantics; do not promise network-level exactly-once delivery.

## Staff authorization and audit

Every mutation checks current authenticated staff identity and a server-side permission for that specific operation. Proposed scopes are `order:read`, `order:confirm`, `order:prepare`, `order:deliver`, `order:cancel`, `refund:approve`, `points:rules:read/write`, `points:adjust`, `wallet:read`, `wallet:adjust`, and `customer:support`; actual roles and segregation of duties need owner approval. Do not rely on hidden buttons or a frontend role flag. MFA is mandatory for staff/admin. High-risk manual wallet or points adjustments should include a reason and may require a second approver, a decision still open.

Audit each status transition and adjustment with actor, role, timestamp, request ID, prior/new state, source/evidence reference, reason category, and approved amount. Redact tokens, OTPs, card/payment details and unnecessary customer PII from logs.

## Cancellation, refund, and WhatsApp abandonment

- Cancellation/refund never edits or deletes an order or ledger event. Record a compensating event linked to the order and original points/wallet transaction.
- Define full vs partial refund effects, return window, staff approval, COD failure handling, and what happens if points were already spent or converted. Until approved, no automatic debit/clawback policy may be invented.
- For an unconfirmed WhatsApp handoff, preserve the order record with no confirmed/delivered status and no points. Owner must approve whether and when it expires, is retained, or receives manual follow-up.
- Do not claim message delivery from `wa.me` navigation. If later using an approved business messaging API/webhook, model provider delivery states separately and verify signatures/replay protection.

## Points earning and redemption integrity

- Store points policy as versioned rules with effective timestamps. For each earn/redeem, snapshot rule ID/version, eligible base amount, currency, computed points, order/coupon references, actor/source and idempotency key.
- Generate coupon codes server-side with cryptographically secure randomness, use a unique constraint, store a keyed digest rather than plaintext where operationally possible, and never log a redeemable code. Enforce per-user ownership, expiry and one-time redemption on the server.
- Credit on one qualifying delivered-order event after any owner-approved hold. Use a unique key such as `(order_id, earning_rule_version, event_kind)` so event retries cannot credit twice. Atomic transaction creates ledger entry and updates a materialized balance if one is used.
- Redemption/conversion locks relevant points batches/wallet row in deterministic order, checks available balance and policy limits, snapshots rule version and writes debit/credit ledger entries in one transaction. Constraints reject duplicate operation IDs or balances below allowed policy.
- **Conversion rules:** admin-configurable, versioned with effective_from/effective_until; each wallet conversion stores the exact rule snapshot, EGP currency, amount in minor units and rounding result. Minimum/maximum limits must be configurable policy fields. No points-to-EGP rate or limit is selected here.

## Points expiry

Model each earn as an identifiable points batch with earned_at, original amount, available amount, expiry_at, policy version and source order. Use the batch policy in effect when earned; publishing a new duration applies to future batches unless the owner explicitly approves a retroactive policy. Expiration is an append-only expiration ledger entry linked to that batch, produced once under unique idempotency. Define spend allocation order (such as earliest-expiring-first) and customer notifications before implementation; both remain business decisions.

## Wallet integrity and EGP

Wallet is an internal One Zero Three store balance denominated in EGP, stored as integer piastres or a rigorously specified decimal type (schema choice remains for technical validation). No cash withdrawal, bank transfer or external money transfer is in scope. A wallet purchase debit, refund credit, conversion credit and manual adjustment each have a type, amount, currency, source, actor and unique idempotency key. Use one DB transaction for each ledger plus balance-snapshot update; forbid client writes and use compensating entries for reversal. Reconcile wallet balance to immutable transactions after each restore and periodically in production. Spending scope (eligible items/shipping/tax/COD/discount combination), expiry and refund treatment remain unresolved.

## Policies not invented

Owner must specify: point earn calculation, eligible order status and hold period, return/clawback treatment, conversion value/rounding/limits, expiry duration and spending order, coupon validity and issue method, wallet eligible checkout amount, unconfirmed-order retention, partial refund workflow, and staff approval matrix. The prior [business decisions register](../business-decisions-required.md) contains the broader unresolved policies. See also [owner decision register](owner-decision-register.md).

