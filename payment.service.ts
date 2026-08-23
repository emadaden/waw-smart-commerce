import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PaymentMethod, PaymentStatus, Prisma } from "@prisma/client";
import { randomUUID } from "crypto";
import { PrismaService } from "../../prisma.service";
import { MockPaymentProvider } from "./providers/mock-payment.provider";

const ACTIVE_STATUSES: PaymentStatus[] = [PaymentStatus.PENDING, PaymentStatus.AUTHORIZED, PaymentStatus.PAID];

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService, private readonly provider: MockPaymentProvider) {}

  async createPayment(organizationId: string, orderId: string, method: PaymentMethod, idempotencyKey: string) {
    if (!idempotencyKey?.trim()) throw new BadRequestException("Idempotency-Key is required");
    if (!Object.values(PaymentMethod).includes(method)) throw new BadRequestException("Unsupported payment method");

    const existing = await this.prisma.payment.findUnique({ where: { idempotencyKey: idempotencyKey.trim() }, include: { order: true } });
    if (existing) {
      if (existing.organizationId !== organizationId || existing.orderId !== orderId) throw new BadRequestException("Idempotency key is already bound to another order");
      return this.publicPayment(existing);
    }

    const order = await this.prisma.order.findFirst({ where: { id: orderId, organizationId } });
    if (!order) throw new NotFoundException("Order not found");
    if (order.status === "CANCELLED") throw new BadRequestException("Cancelled orders cannot be paid");
    if (["SHIPPED", "DELIVERED"].includes(order.status)) throw new BadRequestException("Order is already fulfilled");

    const existingPaid = await this.prisma.payment.findFirst({ where: { orderId, status: PaymentStatus.PAID } });
    if (existingPaid) return this.publicPayment(existingPaid);

    const reference = `WAW-PAY-${randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`;
    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        organizationId,
        amount: order.total,
        currency: "SAR",
        method,
        status: PaymentStatus.PENDING,
        reference,
        idempotencyKey: idempotencyKey.trim(),
      },
    });
    const checkout = await this.provider.createCheckout({
      paymentId: payment.id,
      reference: payment.reference,
      amount: Number(payment.amount),
      currency: payment.currency,
      method: payment.method,
      returnUrl: `/orders/${orderId}`,
    });
    const updated = await this.prisma.payment.update({
      where: { id: payment.id },
      data: { providerRef: checkout.providerRef },
    });
    return { ...this.publicPayment(updated), checkoutUrl: checkout.checkoutUrl, provider: checkout.provider };
  }

  async getForOrganization(organizationId: string, orderId: string) {
    const payments = await this.prisma.payment.findMany({ where: { organizationId, orderId }, orderBy: { createdAt: "desc" } });
    return payments.map((p) => this.publicPayment(p));
  }

  async markPaid(paymentId: string, providerRef?: string) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
      if (!payment) throw new NotFoundException("Payment not found");
      if (payment.status === PaymentStatus.PAID) return this.publicPayment(payment);
      if (![PaymentStatus.PENDING, PaymentStatus.AUTHORIZED].includes(payment.status)) throw new BadRequestException("Payment cannot be marked paid from its current state");

      const updated = await tx.payment.update({ where: { id: paymentId }, data: { status: PaymentStatus.PAID, paidAt: new Date(), providerRef } });
      return this.publicPayment(updated);
    });
  }

  async fail(paymentId: string, reason: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException("Payment not found");
    if (!ACTIVE_STATUSES.includes(payment.status) || payment.status === PaymentStatus.PAID) throw new BadRequestException("Payment cannot be failed from its current state");
    return this.publicPayment(await this.prisma.payment.update({ where: { id: paymentId }, data: { status: PaymentStatus.FAILED, failureReason: reason?.slice(0, 500) || "Payment failed" } }));
  }

  async reconciliation() {
    const grouped = await this.prisma.payment.groupBy({ by: ["status"], _count: { _all: true }, _sum: { amount: true } });
    const unpaidOrders = await this.prisma.order.count({ where: { status: { notIn: ["CANCELLED", "DELIVERED"] }, payments: { none: { status: PaymentStatus.PAID } } } });
    return { currency: "SAR", byStatus: grouped, ordersWithoutPaidPayment: unpaidOrders };
  }

  private publicPayment(payment: Prisma.PaymentGetPayload<{}>) {
    return {
      id: payment.id,
      orderId: payment.orderId,
      amount: Number(payment.amount),
      currency: payment.currency,
      method: payment.method,
      status: payment.status,
      reference: payment.reference,
      providerRef: payment.providerRef,
      failureReason: payment.failureReason,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      checkoutUrl: payment.status === PaymentStatus.PENDING ? `/payments/${payment.id}/checkout` : undefined,
    };
  }
}
