import { Body, Controller, Headers, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../../auth/auth.guard";
import { User } from "../../auth/current-user.decorator";
import { CurrentUser } from "../../auth/auth.types";
import { OrderTransactionService } from "./order-transaction.service";

@Controller("checkout")
@UseGuards(AuthGuard)
export class CheckoutController {
  constructor(private readonly orders: OrderTransactionService) {}

  @Post()
  checkout(
    @User() user: CurrentUser,
    @Headers("x-warehouse-id") warehouseId: string,
    @Body() body: {
      items: { productId: string; quantity: number }[];
      shipping?: number;
    },
  ) {
    return this.orders.createOrder(
      user.organizationId,
      body.items,
      warehouseId,
      body.shipping ?? 0,
    );
  }
}
