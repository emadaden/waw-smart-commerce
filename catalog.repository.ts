import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";

@Injectable()
export class CatalogRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(search?: string) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { sku: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: { name: "asc" },
    });
  }

  findById(id: string) {
    return this.prisma.product.findFirst({
      where: { id, isActive: true },
      include: { category: true },
    });
  }
}
