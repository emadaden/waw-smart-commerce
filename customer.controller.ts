import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../../auth/auth.guard";
import { CustomerService } from "./customer.service";

@Controller("customers")
export class CustomerController {
  constructor(private readonly customers: CustomerService) {}

  @Post("applications")
  apply(@Body() body: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    taxNumber?: string;
  }) {
    return this.customers.apply(body);
  }

  @UseGuards(AuthGuard)
  @Get("applications")
  list() {
    return this.customers.list();
  }

  @UseGuards(AuthGuard)
  @Patch("applications/:id")
  update(
    @Param("id") id: string,
    @Body() body: { status: "PENDING" | "APPROVED" | "REJECTED" },
  ) {
    return this.customers.updateStatus(id, body.status);
  }
}
