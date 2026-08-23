import { Module } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";
import { OrdersRepository } from "./orders.repository";
import { OrderTransactionService } from "./order-transaction.service";
import { CheckoutController } from "./checkout.controller";
import { CustomerOrdersController } from "./customer-orders.controller";
import { AdminOrdersController } from "./admin-orders.controller";
import { AdminOrdersService } from "./admin-orders.service";

@Module({
  controllers: [CheckoutController, CustomerOrdersController, AdminOrdersController],
  providers: [PrismaService, OrdersRepository, OrderTransactionService, AdminOrdersService],
  exports: [OrdersRepository, OrderTransactionService, AdminOrdersService],
})
export class OrdersModule {}
