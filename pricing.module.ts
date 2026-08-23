import { Module } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";
import { PricingRepository } from "./pricing.repository";

@Module({
  providers: [PrismaService, PricingRepository],
  exports: [PricingRepository],
})
export class PricingModule {}
