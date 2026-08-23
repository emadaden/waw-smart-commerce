import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Put,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../auth/auth.guard";
import { User } from "../../auth/current-user.decorator";
import { CurrentUser } from "../../auth/auth.types";
import { CartService } from "./cart.service";

@Controller("cart")
@UseGuards(AuthGuard)
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  get(@User() user: CurrentUser, @Headers("x-warehouse-id") warehouseId: string) {
    return this.cart.getOrCreate(user.organizationId, warehouseId);
  }

  @Put()
  replace(
    @User() user: CurrentUser,
    @Headers("x-warehouse-id") warehouseId: string,
    @Body() body: { items: { productId: string; quantity: number }[] },
  ) {
    return this.cart.replaceItems(user.organizationId, warehouseId, body.items);
  }

  @Delete()
  clear(@User() user: CurrentUser, @Headers("x-warehouse-id") warehouseId: string) {
    return this.cart.clear(user.organizationId, warehouseId);
  }
}
