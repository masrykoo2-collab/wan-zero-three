# Owner Decision Register — Final Approval

All recommendations remain pending until the owner explicitly approves them.

| ID | Decision | Recommendation | Status |
|---|---|---|---|
| D-01 | Architecture | Option B: standalone PostgreSQL with Next.js Route Handlers and integrated authentication | Pending owner approval |
| D-02 | Hosting provider and region | Select after residency, support, private networking and backup review | Pending owner approval |
| D-03 | Production topology | Two nodes; one node only for an explicitly risk accepted pilot | Pending owner approval |
| D-04 | Budget | Approve a monthly range after selecting provider and backup mode | Pending owner approval |
| D-05 | ORM | Drizzle if maintainers are SQL fluent, otherwise Prisma based on team experience | Pending maintainer and owner approval |
| D-06 | Authentication | Better Auth candidate after security and feature review | Pending owner approval |
| D-07 | Email and SMS providers | Choose transactional email and Egyptian OTP delivery if phone OTP launches | Pending owner approval |
| D-08 | Backup and recovery | Plan B WAL archiving is recommended; approve RPO/RTO and operating owner | Pending owner approval |
| D-09 | Operations owner | Name a qualified Linux, PostgreSQL, backup and incident response operator | Pending owner approval; launch blocker |
| D-10 | Product and price source | Define the server authoritative catalog, price and availability source | Pending owner approval; launch blocker |
| D-11 | Order status authority | Define staff roles and any approved future commerce/delivery integration | Pending owner approval |
| D-12 | Points eligibility and conversion | Set earn/reversal rules and configurable EGP conversion values | Pending owner approval |
| D-13 | Points expiry | Set versioned expiry policy and treatment of existing batches | Pending owner approval |
| D-14 | Wallet scope and refund | Confirm store only use, eligible order components and refund behavior | Pending owner approval |
| D-15 | Admin roles and financial permissions | Define least privilege, MFA and approvals for adjustments | Pending owner approval |
| D-16 | Customer data retention | Review hosting location, retention, export and deletion with qualified counsel | Pending owner approval |

No numerical commercial policy, provider, region, or price conversion has been approved. The complete context remains in [the final architecture package](final-architecture-decision.md).
