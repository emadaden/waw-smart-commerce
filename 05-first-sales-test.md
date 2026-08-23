# First Sales Test

## Scenario
Customer Acme Wholesale buys 10 units of SKU WAW-001.

### Preconditions
- Customer account exists.
- Product WAW-001 exists.
- Customer price is configured.
- Warehouse has >= 10 available units.

### Expected
1. Customer authenticates.
2. Product is returned with customer price.
3. Cart accepts quantity 10.
4. Server recalculates subtotal, tax and total.
5. Server checks available inventory.
6. Order is created as PENDING.
7. Inventory reservation is recorded.
8. Admin sees the order.
9. Admin can confirm it.
10. Every privileged mutation creates an audit record.

### Failure tests
- quantity <= 0
- quantity > available stock
- inactive product
- missing customer price
- unauthorized admin operation
- client sends a forged total
