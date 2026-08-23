import { Module } from "@nestjs/common";
import { PaymentController } from "./payment.controller";
import { PaymentService } from "./payment.service";
import { MockPaymentProvider } from "./providers/mock-payment.provider";

@Module({
  controllers: [PaymentController],
  providers: [PaymentService, MockPaymentProvider],
  exports: [PaymentService],
})
export class PaymentModule {}
