import { Body, Controller, Get, Headers, Param, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../../auth/auth.guard";
import { CurrentUser } from "../../auth/auth.types";
import { User } from "../../auth/current-user.decorator";
import { AdminGuard } from "../admin/admin.guard";
import { PaymentMethod } from "@prisma/client";
import { PaymentService } from "./payment.service";

@Controller("payments")
@UseGuards(AuthGuard)
export class PaymentController {
  constructor(private readonly payments: PaymentService) {}

  @Post()
  create(
    @User() user: CurrentUser,
    @Headers("idempotency-key") idempotencyKey: string,
    @Body() body: { orderId: string; method: PaymentMethod },
  ) {
    return this.payments.createPayment(user.organizationId, body.orderId, body.method, idempotencyKey);
  }

  @Get("order/:orderId")
  listForOrder(@User() user: CurrentUser, @Param("orderId") orderId: string) {
    return this.payments.getForOrganization(user.organizationId, orderId);
  }

  @Post(":paymentId/mark-paid")
  @UseGuards(AdminGuard)
  markPaid(@Param("paymentId") paymentId: string, @Body() body: { providerRef?: string }) {
    return this.payments.markPaid(paymentId, body.providerRef);
  }

  @Post(":paymentId/fail")
  @UseGuards(AdminGuard)
  fail(@Param("paymentId") paymentId: string, @Body() body: { reason: string }) {
    return this.payments.fail(paymentId, body.reason);
  }

  @Get("reconciliation")
  @UseGuards(AdminGuard)
  reconciliation() {
    return this.payments.reconciliation();
  }
}
