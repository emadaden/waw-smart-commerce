import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";

@Injectable()
export class InventoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async available(productId: string, warehouseId: string) {
    const balance = await this.prisma.inventoryBalance.findUnique({
      where: { productId_warehouseId: { productId, warehouseId } },
    });
    if (!balance) return 0;
    return Number(balance.onHand) - Number(balance.reserved);
  }
}
