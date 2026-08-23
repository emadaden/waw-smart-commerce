# WAW Security Baseline

## Required
- Passwords are hashed; never stored in plaintext.
- Secrets only live in environment variables/secret storage.
- JWT/session tokens are short-lived and revocable.
- Admin endpoints require role authorization.
- Every privileged mutation is audited.
- Order totals are server-calculated.
- Prices are resolved server-side.
- Inventory reservation happens in a database transaction.
- Use parameterized queries/ORM; never concatenate SQL from user input.
- Rate-limit authentication and public endpoints.
- Validate request bodies at the API boundary.
- Keep production database inaccessible directly from the public internet.
- Backups and restore tests are required before production launch.

## AI boundary
AI agents cannot write directly to PostgreSQL. They invoke approved commerce tools that enforce authorization, validation, transactions and audit logging.
