import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";
import { OrderStatus } from "@prisma/client";
import { calculateOrder } from "./order-calculator";

export interface TransactionLine {
  productId: string;
  quantity: number;
}

@Injectable()
export class OrderTransactionService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrder(
    organizationId: string,
    lines: TransactionLine[],
    warehouseId: string,
    shipping = 0,
  ) {
    if (!lines.length) throw new Error("Order must contain items");

    return this.prisma.$transaction(async (tx) => {
      const productIds = lines.map((x) => x.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
      });

      if (products.length !== new Set(productIds).size) {
        throw new Error("One or more products are unavailable");
      }

      const priceMappings = await tx.customerPriceList.findMany({
        where: { organizationId, priceList: { isActive: true } },
        include: {
          priceList: {
            include: {
              items: {
                where: { productId: { in: productIds } },
                orderBy: { minQuantity: "desc" },
              },
            },
          },
        },
      });

      const priceFor = (productId: string, quantity: number) => {
        const candidates = priceMappings
          .flatMap((m) => m.priceList.items)
          .filter(
            (i) =>
              i.productId === productId &&
              Number(i.minQuantity) <= quantity,
          )
          .map((i) => Number(i.unitPrice));
        if (!candidates.length) {
          throw new Error(`No customer price configured for ${productId}`);
        }
        return Math.min(...candidates);
      };

      const calculatedLines = [];
      for (const line of lines) {
        if (line.quantity <= 0) throw new Error("Invalid quantity");

        const balance = await tx.inventoryBalance.findUnique({
          where: {
            productId_warehouseId: { productId: line.productId, warehouseId },
          },
        });

        const available = balance
          ? Number(balance.onHand) - Number(balance.reserved)
          : 0;

        if (line.quantity > available) {
          throw new Error(
            `Insufficient stock for ${line.productId}. Available: ${available}`,
          );
        }

        const unitPrice = priceFor(line.productId, line.quantity);
        calculatedLines.push({ ...line, unitPrice });
      }

      const totals = calculateOrder(calculatedLines, 0.15, 0, shipping);
      const orderNumber = `WAW-${Date.now()}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          organizationId,
          status: OrderStatus.PENDING,
          subtotal: totals.subtotal,
          discount: totals.discount,
          tax: totals.tax,
          shipping: totals.shipping,
          total: totals.total,
          items: {
            create: calculatedLines.map((line) => ({
              productId: line.productId,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              subtotal: Number((line.quantity * line.unitPrice).toFixed(2)),
            })),
          },
          statusHistory: {
            create: { to: OrderStatus.PENDING, note: "Order created" },
          },
        },
        include: { items: true },
      });

      for (const line of lines) {
        await tx.inventoryBalance.update({
          where: {
            productId_warehouseId: {
              productId: line.productId,
              warehouseId,
            },
          },
          data: {
            reserved: { increment: line.quantity },
          },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: line.productId,
            warehouseId,
            movementType: "RESERVE",
            quantity: line.quantity,
            referenceType: "ORDER",
            referenceId: order.id,
          },
        });
      }

      return order;
    });
  }
}
