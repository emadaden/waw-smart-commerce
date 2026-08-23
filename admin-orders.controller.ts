import { Body, Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../../auth/auth.guard";
import { AdminGuard } from "../admin/admin.guard";
import { OrderStatus } from "@prisma/client";
import { AdminOrdersService } from "./admin-orders.service";

@Controller("admin/orders")
@UseGuards(AuthGuard, AdminGuard)
export class AdminOrdersController {
  constructor(private readonly orders: AdminOrdersService) {}

  @Get()
  list(@Query("status") status?: OrderStatus) {
    return this.orders.list(status);
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.orders.get(id);
  }

  @Patch(":id/status")
  transition(
    @Param("id") id: string,
    @Body() body: { status: OrderStatus; note?: string },
  ) {
    return this.orders.transition(id, body.status, body.note);
  }
}
