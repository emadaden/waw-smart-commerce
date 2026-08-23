import { Controller, Get, Param, NotFoundException, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../../auth/auth.guard";
import { User } from "../../auth/current-user.decorator";
import { CurrentUser } from "../../auth/auth.types";
import { PrismaService } from "../../prisma.service";

@Controller("orders")
@UseGuards(AuthGuard)
export class CustomerOrdersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("mine")
  async mine(@User() user: CurrentUser) {
    return this.prisma.order.findMany({
      where: { organizationId: user.organizationId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        subtotal: true,
        discount: true,
        shipping: true,
        tax: true,
        total: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  @Get("mine/:id")
  async detail(@User() user: CurrentUser, @Param("id") id: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, organizationId: user.organizationId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        subtotal: true,
        discount: true,
        shipping: true,
        tax: true,
        total: true,
        createdAt: true,
        updatedAt: true,
        items: {
          select: {
            id: true,
            quantity: true,
            unitPrice: true,
            subtotal: true,
            product: { select: { id: true, sku: true, name: true, unit: true } },
          },
        },
        statusHistory: {
          orderBy: { createdAt: "asc" },
          select: { id: true, from: true, to: true, note: true, createdAt: true },
        },
      },
    });

    if (!order) throw new NotFoundException("Order not found");
    return order;
  }
}
