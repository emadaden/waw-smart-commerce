import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { OrderStatus } from "@prisma/client";
import { PrismaService } from "../../prisma.service";
import { canTransition } from "./order-status";

@Injectable()
export class AdminOrdersService {
  constructor(private readonly prisma: PrismaService) {}

  list(status?: OrderStatus) {
    return this.prisma.order.findMany({
      where: status ? { status } : undefined,
      include: {
        organization: true,
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async get(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        organization: true,
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!order) throw new NotFoundException("Order not found");
    return order;
  }

  async transition(id: string, to: OrderStatus, note?: string) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!order) throw new NotFoundException("Order not found");
      if (!canTransition(order.status, to as any)) {
        throw new BadRequestException(
          `Cannot change order from ${order.status} to ${to}`,
        );
      }

      if (to === OrderStatus.CANCELLED) {
        const movements = await tx.inventoryMovement.findMany({
          where: { referenceType: "ORDER", referenceId: order.id, movementType: "RESERVE" },
        });
        for (const movement of movements) {
          await tx.inventoryBalance.update({
            where: { productId_warehouseId: { productId: movement.productId, warehouseId: movement.warehouseId } },
            data: { reserved: { decrement: movement.quantity } },
          });
          await tx.inventoryMovement.create({
            data: {
              productId: movement.productId,
              warehouseId: movement.warehouseId,
              movementType: "RELEASE_RESERVATION",
              quantity: movement.quantity,
              referenceType: "ORDER",
              referenceId: order.id,
            },
          });
        }
      }

      if (to === OrderStatus.SHIPPED) {
        const movements = await tx.inventoryMovement.findMany({
          where: { referenceType: "ORDER", referenceId: order.id, movementType: "RESERVE" },
        });
        for (const movement of movements) {
          await tx.inventoryBalance.update({
            where: { productId_warehouseId: { productId: movement.productId, warehouseId: movement.warehouseId } },
            data: {
              reserved: { decrement: movement.quantity },
              onHand: { decrement: movement.quantity },
            },
          });
          await tx.inventoryMovement.create({
            data: {
              productId: movement.productId,
              warehouseId: movement.warehouseId,
              movementType: "SHIP",
              quantity: movement.quantity,
              referenceType: "ORDER",
              referenceId: order.id,
            },
          });
        }
      }

      const updated = await tx.order.update({
        where: { id },
        data: { status: to },
      });
      await tx.orderStatusHistory.create({
        data: { orderId: id, from: order.status, to, note: note?.trim() || null },
      });
      return updated;
    });
  }
}
