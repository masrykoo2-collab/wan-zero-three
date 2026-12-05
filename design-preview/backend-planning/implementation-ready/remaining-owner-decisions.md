# Remaining Owner Decisions

No commercial policy was added beyond the temporary local 10% coupon preview explicitly requested for this phase. The approved planning register remains the source of infrastructure decisions: [owner decision register](../final-approval/owner-decision-register.md).

## Product policy decisions

| Decision | Why implementation needs it |
|---|---|
| Points earning eligibility, earning formula, pending-to-available event, and reversals | Defines which orders earn points and ledger reversal behavior. |
| Points-to-EGP conversion, minimum/maximum redemption, and whether points can be combined with coupons | Determines checkout quotes and wallet ledger entries. No conversion rate is assumed here. |
| Points expiry and handling of existing batches | Determines scheduled expiration and customer notifications. |
| Wallet application scope (products/shipping/tax), refund rules and any wallet-credit treatment | Prevents incorrect balances during cancellations and returns. No cash-out or person-to-person transfer is included. |
| Coupon production rate, eligible item/category list, validity window, usage limits and stacking policy | Replaces local `ONE003` Demo settings with enforceable server rules. |
| Return/cancellation and delivery status authority | Determines when points/coupons reverse and how customer order tracking is sourced. |
| Whether account creation starts with phone, email or both; verification expiry/resend policy | Required before real sign-up and recovery can be enabled. |
| Google/Facebook OAuth providers and branding/assets | Requires provider selection and credentials; OAuth is currently disabled. |

## Infrastructure and operations decisions still pending

Provider/region, monthly budget, one-node pilot risk acceptance versus two-node production, final ORM (Drizzle/Prisma), authentication provider, email/SMS vendor, backup/RPO/RTO values, named operations owner, authoritative product/price/inventory system, admin roles/MFA/financial approval rules, and customer-data retention/export/deletion. See IDs D-01 through D-16 in the linked register.

## Release gate

Do not enable real balances, coupon redemption, order persistence, account creation, OTP, OAuth, or WhatsApp order handoff against production until the related policies, auth, server validation, ledger controls, operational ownership and recovery arrangements are approved and implemented.
