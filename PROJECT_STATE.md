# WAW Smart Commerce — Project State

## Current release
**v2.3 — Saudi Payment Provider Adapter + Local Preview Foundation**

## Product principle
Build → Test → Fix → Next

## Completed foundation
- Customer onboarding and approval
- Secure first-user invitation
- Argon2id password hashing
- Persistent database sessions with refresh-token rotation
- Catalog and customer pricing foundation
- Cart and checkout
- Transactional stock reservation
- Admin order management and strict order state machine
- Inventory release on cancellation
- Inventory deduction on shipment
- Customer order list and detail tracking
- Server-derived payment intents with idempotency keys
- Persistent Payment model with SAR amount snapshot and status lifecycle
- Payment/order ownership checks and admin reconciliation
- Admin-only payment settlement/failure actions
- Provider abstraction with a local mock checkout adapter
- Provider reference attached to payment records
- Local-only preview workflow with Docker PostgreSQL/Redis and separate API/web ports

## Current end-to-end flow
Application → Approval → Invitation → Account → Login → Catalog/Pricing → Cart → Checkout → Order Reservation → Admin Fulfillment → Customer Tracking

## Current release acceptance target
A real buyer can log in, submit an order, see it in My Orders, open its details, and follow its status timeline while an admin processes the order.

## Next release
**v2.4 — Saudi e-invoicing foundation + production payment webhook contract**
