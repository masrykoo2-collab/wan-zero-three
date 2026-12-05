# Future Backend API Contracts (Conceptual Only)

These examples describe the integration boundary. No routes are implemented by this phase. The final architecture plan recommends Next.js Route Handlers and standalone PostgreSQL, subject to the pending owner register; use the chosen auth strategy to establish the principal and authorize every request.

## Authentication

Future endpoints: `POST /auth/register`, `POST /auth/login`, `POST /auth/recovery`, `POST /auth/logout`; OAuth callback routes are provider-dependent. Passwords and OTP values are submitted over HTTPS and handled server-side only. Responses must not disclose whether an email or phone has an account during recovery.

Example login request:

```json
{ "identifier": "+201100000000", "password": "<user input>" }
```

```json
{ "data": { "user": { "id": "usr_…", "displayName": "…" }, "session": { "expiresAt": "2027-01-01T00:00:00Z" } } }
```

## Profile and balances

- `GET /me` → authenticated profile and verified contacts.
- `GET /me/points` → `{ total, available, pending, currency: "POINTS", ledger: [...] }`.
- `GET /me/wallet` → `{ balance: "0.00", currency: "EGP", transactions: [...] }`.

The server calculates summaries from ledger entries. The UI never posts a new balance. Admin adjustments, if later approved, require scoped authorization, audit records, and append-only compensating entries.

## Coupon quote

`POST /coupons/validate` accepts a cart snapshot and code, but the backend resolves current product/variant IDs and prices from the authoritative source.

```json
{ "code": "ONE003", "items": [{ "productId": "sw-001", "variantId": "sw-001-silver", "quantity": 1 }] }
```

```json
{ "data": { "code": "ONE003", "discount": "0.00", "currency": "EGP", "expiresAt": "2027-01-01T00:00:00Z", "quoteId": "q_…" } }
```

The example amount is illustrative only and deliberately does not specify an approved rate. Quote use, expiration, customer eligibility and item eligibility must be rechecked when creating the order.

## Order request and WhatsApp handoff

`POST /orders` accepts a client-generated idempotency key, customer delivery fields, product IDs/variant IDs/quantities, and optional coupon code. Do not accept client-supplied unit prices, discount totals, shipping amounts or final total as authoritative.

```json
{
  "idempotencyKey": "<random per checkout attempt>",
  "customer": { "fullName": "…", "phone": "…", "governorate": "…", "city": "…", "address": "…" },
  "items": [{ "productId": "sw-001", "variantId": "sw-001-silver", "quantity": 1 }],
  "couponCode": "ONE003"
}
```

```json
{
  "data": {
    "order": { "id": "ord_…", "status": "pending_confirmation", "currency": "EGP", "items": [], "subtotal": "<server amount>", "discount": "<server amount>", "shipping": "<server amount>", "total": "<server amount>" },
    "whatsAppHandoff": { "url": "<server-generated wa.me URL>" }
  }
}
```

Persist the order before returning the handoff. An opened WhatsApp link does not prove the message was sent or received. Use one database transaction for order rows and reserved coupon usage; use idempotency to make duplicate submits safe. Release or reverse reservations according to owner-approved cancellation/refund rules.

## Error envelope

Use stable codes and localized UI messages, without internal exception or PII leakage:

```json
{ "error": { "code": "COUPON_EXPIRED", "requestId": "req_…" } }
```

Expected codes include `INVALID_INPUT`, `UNAUTHENTICATED`, `FORBIDDEN`, `COUPON_INVALID`, `COUPON_EXPIRED`, `COUPON_ALREADY_USED`, `OUT_OF_STOCK`, `PRICE_CHANGED`, `IDEMPOTENCY_CONFLICT`, `RATE_LIMITED`, and `UNAVAILABLE`. Choose HTTP status codes per the final API design. All private endpoints require server authorization; mutating browser-session endpoints also need CSRF protection and rate limits.
