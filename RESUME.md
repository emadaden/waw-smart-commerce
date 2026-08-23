# WAW Resume

## Current version
v2.3 — Saudi Payment Provider Adapter + Local Preview Foundation

## Current flow
Customer application → approval → invitation → account → persistent session → catalog/pricing → cart → checkout → PENDING order → admin fulfillment → customer tracking → server-derived payment intent → local provider adapter/reconciliation.

## Payment safety
- Payment amount is copied from the persisted order total; client amount is ignored.
- Payment creation requires an Idempotency-Key.
- Repeated requests with the same key return the same payment.
- Customer payment access is organization-scoped.
- Settlement and failure endpoints are admin-only.
- Provider references are persisted on payment records.

## Next
v2.4 — Saudi e-invoicing foundation + production payment webhook contract.
