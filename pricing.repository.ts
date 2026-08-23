import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";

@Injectable()
export class PricingRepository {
  constructor(private readonly prisma: PrismaService) {}

  async resolveUnitPrice(
    organizationId: string,
    productId: string,
    quantity: number,
  ): Promise<number | null> {
    const mappings = await this.prisma.customerPriceList.findMany({
      where: { organizationId, priceList: { isActive: true } },
      include: {
        priceList: {
          include: {
            items: {
              where: {
                productId,
                minQuantity: { lte: quantity },
              },
              orderBy: { minQuantity: "desc" },
              take: 1,
            },
          },
        },
      },
    });

    const candidates = mappings
      .map((m) => m.priceList.items[0])
      .filter(Boolean)
      .map((item) => Number(item.unitPrice));

    return candidates.length ? Math.min(...candidates) : null;
  }
}
