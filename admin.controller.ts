import { Controller, Get, Patch, Param, Body, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../../auth/auth.guard";
import { AdminGuard } from "./admin.guard";
import { CustomerService } from "../customers/customer.service";

@Controller("admin")
@UseGuards(AuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly customers: CustomerService) {}

  @Get("customers/applications")
  applications() {
    return this.customers.list();
  }

  @Post("customers/applications/:id/invitation")
  createInvitation(@Param("id") id: string) {
    return this.customers.createFirstUserInvitation(id);
  }

  @Patch("customers/applications/:id")
  updateCustomer(
    @Param("id") id: string,
    @Body() body: { status: "PENDING" | "APPROVED" | "REJECTED" },
  ) {
    return this.customers.updateStatus(id, body.status);
  }
}
