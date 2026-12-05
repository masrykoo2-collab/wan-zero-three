# Infrastructure Security Plan

This is a proposed control set for a future self-hosted deployment. It does not constitute a security certification and no settings have been applied.

## Secrets and environment configuration

- Keep production secrets in a protected host secret store or deployment secret manager. For a small Compose deployment, use root-readable secret files or Docker secrets where supported; avoid committing real values or placing them in image layers, shell history, logs, screenshots, or client-side NEXT_PUBLIC variables.
- Maintain separate secrets per environment and rotate credentials on staff change or suspected exposure. Do not share a database superuser credential with the web application.
- OAuth client secrets, session/signing keys, DB credentials, SMTP/SMS credentials, backup encryption keys, and deployment SSH keys each need distinct ownership and rotation procedures.
- The project audit found only public environment variable names in the example file; no secret values are reproduced here.

## Host, SSH, and firewall

- Use a maintained Linux LTS image and apply security updates on a documented schedule; stage disruptive kernel/runtime updates where practical.
- SSH keys only, no password login, no direct root login; restrict SSH source addresses or use a VPN/bastion where feasible. Require MFA for the provider console. Keep a tested emergency access path.
- Default-deny inbound firewall. Expose only 80/443 at the public proxy and a restricted SSH path. Never expose PostgreSQL, Docker API/socket, Studio, metrics, or admin ports publicly.
- Keep application-to-database and backup paths on a private network or authenticated encrypted connection. Allow DB ingress only from app/backup/admin source identities as needed.
- Run services with non-root users, read-only filesystems where practical, minimal capabilities, resource limits, and patched base images.

## Application and database controls

- All business validation and authorization run on the server. Never accept a client-supplied balance, points award, coupon ownership, product price, role, or order status as authoritative.
- Use separate PostgreSQL roles for migrations, app runtime, backup, and read-only monitoring. The runtime role gets only the operations its features require. Keep schema ownership away from normal requests.
- Use parameterized query APIs; validate input with schemas; encode output and use a restrictive Content Security Policy. Do not build SQL from untrusted strings.
- Use secure, HttpOnly, SameSite cookies, HTTPS-only secure cookies, short-lived verification/recovery tokens, single-use OTP/reset tokens, and session rotation after login or privilege change.
- Enforce CSRF protections for cookie-authenticated state changes and validate OAuth state/PKCE, redirect allowlists, callback URLs, provider audience/issuer, and account-linking rules.
- Rate-limit login, OTP send/verify, password reset, coupon attempts, order creation, and admin actions at proxy and application layers. Use progressive delays and abuse alerts; avoid account enumeration in responses.
- Add idempotency keys and database uniqueness constraints for order creation, coupon redemption, points credit, wallet transaction, and reversal. Use one PostgreSQL transaction for every multi-record balance-changing operation.
- Keep ledger and wallet transaction history append-only to the application runtime role; use compensating records for reversal. Audit administrative rule changes, adjustment reason, actor, timestamp, request ID, and before/after values.

## Admin access and operations

- Separate customer and admin authorization; default-deny admin routes and enforce role checks on every server-side action.
- Require MFA for privileged users and provider/hosting accounts. Restrict admin ingress by VPN/IP where practical; log admin sign-in, failed access and high-risk actions.
- Keep admin recovery codes and break-glass access under separate custody with periodic review.
- Monitor OS/container/database security signals, failed auth bursts, unexpected public ports, DB connection anomalies, disk exhaustion, backup age, certificate expiry, and application exceptions. Send alerts to an assigned owner.
- Centralize logs with access control and retention. Redact passwords, OTPs, reset links, access tokens, session cookies, OAuth codes, full addresses and unnecessary personal data.
- Pin and review container versions; scan application dependencies and images in CI; subscribe to upstream security advisories. Apply urgent fixes through a documented emergency release process.

## Privacy and customer data

Collect only data needed for account, delivery, orders, points, and support. Decide retention and deletion rules before launch, while preserving records required for financial/order reconciliation and legal obligations. Limit production data access to named staff; use synthetic or redacted data outside production. Encrypt volumes and backups, and log access to sensitive exports. Choose server and backup locations only after reviewing customer-data residency and applicable Egyptian privacy/legal requirements with qualified counsel.

## Supabase-specific controls if Option A is selected

Keep Kong/API gateway, Auth, and database configuration aligned with the official self-hosted deployment. Change all default/example secrets before deployment, expose only the gateway and reverse proxy publicly, keep Studio restricted, protect the database and pooler on internal networks, and review every enabled service. Self-hosted Supabase requires the owner to patch and operate the stack; it does not inherit managed-platform backup/PITR or management-plane safeguards. [Supabase self-hosting](https://supabase.com/docs/guides/self-hosting), [Docker deployment guide](https://supabase.com/docs/guides/self-hosting/docker)

