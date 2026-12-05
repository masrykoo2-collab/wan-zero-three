# One Zero Three — Security Plan (OWASP ASVS-Aligned)

## 1. Security Posture & Scope
One Zero Three is a commercial storefront handling customer contact/shipping details, cart state, payment flows, order tracking lookups, and Coming Soon waitlist submissions. Security controls follow **OWASP ASVS Level 1–2** principles proportional to e-commerce risk.

## 2. Threat Model & Core Controls

### A. Secrets & Backend Isolation (ASVS V14 / V1)
- **Zero Client Secrets:** WooCommerce Consumer Keys/Secrets, payment gateway secret keys, webhook signing secrets, and database credentials live strictly in server-side environment variables (`.env.local`, hosting secret manager) and are **never** prefixed with `NEXT_PUBLIC_`.
- **BFF Proxy Pattern:** Browser clients talk only to Next.js Server Actions / Route Handlers (`/api/*`), which validate payloads and communicate with the commerce/payment backend.

### B. Checkout & Price Integrity (ASVS V4 / Business Logic)
- **Server-Authoritative Pricing:** Never trust product prices, discounts, shipping costs, or cart totals sent from the client. Recompute all totals server-side from authoritative backend SKUs/variants before creating a payment intent or order.
- **Webhook Verification:** Payment confirmations must be verified cryptographically (HMAC signature verification on payment gateway webhooks) and idempotently processed—never mark an order as paid solely from a client redirect URL (`/order/success`).

### C. Input Validation & Injection Prevention (ASVS V5)
- **Strict Schema Validation:** Validate every form and API input (checkout address, email/phone, coupon code, waitlist signup, search query, order tracking lookup) with **Zod** on both client (UX) and server (enforcement).
- **XSS & Sanitization:** If any rich HTML descriptions come from WooCommerce/CMS, sanitize strictly with an allowlist sanitizer (e.g., `isomorphic-dompurify`) before rendering; avoid `dangerouslySetInnerHTML` elsewhere.
- **SQL / Query Safety:** Use parameterized queries/ORM or typed REST/GraphQL client parameters; never interpolate user search strings into raw queries.

### D. Order Tracking & PII Privacy (ASVS V2 / V8)
- **Two-Factor Lookup for Guest Tracking:** `/track-order` must require **both** `Order Number` AND `Email or Phone` (matching the order) before returning status—never enumerate orders by sequential ID alone.
- **Data Minimization:** Return only shipment milestone status, masked destination city, and carrier tracking link; never expose full street address, payment metadata, or phone numbers on public tracking responses.
- **Rate Limiting:** Apply IP + identifier rate limiting on `/api/track-order`, `/api/waitlist`, and `/api/checkout` to prevent enumeration, spam, and card-testing bots (with optional Turnstile/Honeypot only if needed—no dark patterns).

### E. Transport, Headers & Cookies (ASVS V3 / V9 / V14)
- **HTTPS Only:** Enforce TLS + HSTS in production.
- **Security Headers (`next.config`):** Configure `Content-Security-Policy` (restricting `script-src`, `img-src`, `connect-src` to explicit allowlisted payment/CDN domains), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` / `frame-ancestors 'none'`.
- **Session/Cart Cookies:** If using server session/cart tokens, set `HttpOnly`, `Secure`, `SameSite=Lax`.
- **CSRF Protection:** Server Actions / API mutations verify `Origin`/`Host` headers and use SameSite cookies or CSRF tokens.

### F. Supply Chain, Error Handling & Logging
- Run `npm audit` and lockfile integrity checks before release.
- Return sanitized, actionable user error messages (`"Unable to verify order details"`)—never leak stack traces, internal API URLs, or SQL/PHP errors to the browser.
- Redact PII (emails, phone numbers, addresses, tokens) from application logs.
