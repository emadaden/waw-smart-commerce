import { Module } from "@nestjs/common";
import { CatalogRepository } from "./catalog.repository";
import { CatalogController } from "./catalog.controller";
import { PrismaService } from "../../prisma.service";

@Module({
  controllers: [CatalogController],
  providers: [CatalogRepository, PrismaService],
  exports: [CatalogRepository],
})
export class CatalogModule {}
