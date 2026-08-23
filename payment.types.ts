export type PaymentMethod = "CARD" | "MADA" | "APPLE_PAY" | "STC_PAY" | "BANK_TRANSFER";
export type PaymentStatus = "PENDING" | "AUTHORIZED" | "PAID" | "FAILED" | "CANCELLED";

export interface CreatePaymentRequest {
  orderId: string;
  method: PaymentMethod;
  idempotencyKey: string;
}
