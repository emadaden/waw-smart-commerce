import { Controller, Get, Param, Query } from "@nestjs/common";
import { CatalogRepository } from "./catalog.repository";

@Controller("products")
export class CatalogController {
  constructor(private readonly catalog: CatalogRepository) {}

  @Get()
  list(@Query("q") q?: string) {
    return this.catalog.list(q);
  }

  @Get(":id")
  find(@Param("id") id: string) {
    return this.catalog.findById(id);
  }
}
