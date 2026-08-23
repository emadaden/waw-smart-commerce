# WAW Resume

## Current version
v2.2 — Payment Integration Hardening + Order/Payment Reconciliation

## Current flow
Customer application → approval → invitation → account → persistent session → catalog/pricing → checkout → PENDING order → admin fulfillment → customer tracking → server-derived payment intent → payment reconciliation.

## Payment safety
- Payment amount is copied from the persisted order total; client amount is ignored.
- Payment creation requires an Idempotency-Key.
- Repeated requests with the same key return the same payment.
- Customer payment access is organization-scoped.
- Settlement and failure endpoints are admin-only.

## Next
v2.3 — Saudi payment provider adapter + invoice foundation.
