import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { PrismaService } from "./prisma.service";
import { CatalogModule } from "./modules/catalog/catalog.module";
import { PricingModule } from "./modules/pricing/pricing.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { CartModule } from "./modules/cart/cart.module";
import { AuthModule } from "./auth/auth.module";
import { CustomerModule } from "./modules/customers/customer.module";
import { PaymentModule } from "./modules/payments/payment.module";
import { AdminModule } from "./modules/admin/admin.module";

@Module({
  imports: [
    AuthModule,
    CustomerModule,
    PaymentModule,
    AdminModule,
    CatalogModule,
    PricingModule,
    OrdersModule,
    CartModule,
  ],
  controllers: [HealthController],
  providers: [PrismaService],
})
export class AppModule {}
