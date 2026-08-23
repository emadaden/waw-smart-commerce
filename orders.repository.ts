import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";
import { OrderStatus } from "@prisma/client";

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  listForOrganization(organizationId: string) {
    return this.prisma.order.findMany({
      where: { organizationId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  listAll(status?: OrderStatus) {
    return this.prisma.order.findMany({
      where: status ? { status } : undefined,
      include: { organization: true, items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });
  }
}
