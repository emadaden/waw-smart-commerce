import { calculateOrder } from "./order-calculator";
import { canTransition } from "./order-status";
import { assertCanReserve } from "../inventory/inventory-policy";

describe("WAW order rules", () => {
  it("calculates tax and total on the server", () => {
    const result = calculateOrder(
      [{ quantity: 10, unitPrice: 100 }],
      0.15,
    );

    expect(result.subtotal).toBe(1000);
    expect(result.tax).toBe(150);
    expect(result.total).toBe(1150);
  });

  it("rejects stock overdraw", () => {
    expect(() => assertCanReserve(5, 1, 5)).toThrow();
  });

  it("allows the first valid order transition", () => {
    expect(canTransition("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransition("PROCESSING", "READY")).toBe(true);
    expect(canTransition("PENDING", "SHIPPED")).toBe(false);
  });
});
