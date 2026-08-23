# WAW Build Log

- v2.0: Admin Order Management implemented.
- Added strict order state machine with READY.
- Added order status history and updatedAt.
- Added admin order list/detail/status endpoints.
- Added transactional reservation release on cancellation.
- Added transactional inventory deduction on shipment.
- v2.1: Added customer order detail endpoint scoped to the authenticated organization.
- v2.1: Added customer order tracking timeline and detailed totals/items UI.
- v2.1: Added browser session helper with access-token refresh and retry.
- v2.1: Login now persists refresh tokens; logout revokes the server session before clearing local state.

- v2.2: Added persistent Payment model and payment/order relation.
- v2.2: Payment amount is server-derived from Order.total; client-supplied amount removed.
- v2.2: Added Idempotency-Key protection for payment creation.
- v2.2: Added payment status lifecycle, admin settlement/failure endpoints, and reconciliation report.
- v2.2: Added organization-scoped customer payment lookup.
- v2.2: Added Payment migration and updated payment UI to stop trusting client amounts.


## v2.3 — Provider adapter + local preview
- Added PaymentProvider contract and MockPaymentProvider for local development.
- Payment creation now asks the provider for a checkout session and stores providerRef.
- Added `.env.local.example` with API on 4000 and Next.js on 3000.
- Added `run-local.sh` and `LOCAL_PREVIEW.md` for a private localhost preview.
- Production payment credentials are intentionally not included.
