import { calculateOrder } from "./order-calculator";
import { assertCanReserve } from "../inventory/inventory-policy";

export interface CreateOrderInput {
  lines: { productId: string; quantity: number; unitPrice: number }[];
  onHandByProduct: Record<string, number>;
  reservedByProduct?: Record<string, number>;
  taxRate?: number;
  shipping?: number;
}

export function validateAndCalculateOrder(input: CreateOrderInput) {
  if (!input.lines.length) throw new Error("Order must contain items");

  for (const line of input.lines) {
    assertCanReserve(
      input.onHandByProduct[line.productId] ?? 0,
      input.reservedByProduct?.[line.productId] ?? 0,
      line.quantity,
    );
  }

  return calculateOrder(
    input.lines,
    input.taxRate ?? 0.15,
    0,
    input.shipping ?? 0,
  );
}
