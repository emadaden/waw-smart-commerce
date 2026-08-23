import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AdminGuard } from "./admin.guard";
import { CustomerModule } from "../customers/customer.module";

@Module({
  imports: [CustomerModule],
  controllers: [AdminController],
  providers: [AdminGuard],
})
export class AdminModule {}
