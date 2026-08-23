import { validateAndCalculateOrder } from "./order-validation";

describe("create order validation", () => {
  it("calculates a valid order", () => {
    const result = validateAndCalculateOrder({
      lines: [{ productId: "p1", quantity: 10, unitPrice: 50 }],
      onHandByProduct: { p1: 20 },
    });

    expect(result.total).toBe(575);
  });

  it("rejects quantity above available stock", () => {
    expect(() =>
      validateAndCalculateOrder({
        lines: [{ productId: "p1", quantity: 11, unitPrice: 50 }],
        onHandByProduct: { p1: 10 },
      }),
    ).toThrow("Insufficient stock");
  });
});
