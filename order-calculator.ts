export interface OrderLineInput {
  quantity: number;
  unitPrice: number;
}

export interface CalculatedOrder {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
}

export function calculateOrder(
  lines: OrderLineInput[],
  taxRate = 0.15,
  discount = 0,
  shipping = 0,
): CalculatedOrder {
  if (!lines.length) throw new Error("Order must contain at least one item");

  const subtotal = lines.reduce((sum, line) => {
    if (line.quantity <= 0) throw new Error("Invalid quantity");
    if (line.unitPrice < 0) throw new Error("Invalid unit price");
    return sum + line.quantity * line.unitPrice;
  }, 0);

  const safeDiscount = Math.max(0, Math.min(discount, subtotal));
  const taxable = subtotal - safeDiscount;
  const tax = taxable * taxRate;
  const total = taxable + tax + Math.max(0, shipping);

  return {
    subtotal: round(subtotal),
    discount: round(safeDiscount),
    tax: round(tax),
    shipping: round(Math.max(0, shipping)),
    total: round(total),
  };
}

function round(value: number): number {
  return Number(value.toFixed(2));
}
