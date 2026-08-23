import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { Cart, CartLineInput } from "./cart.types";

@Injectable()
export class CartService {
  private readonly carts = new Map<string, Cart>();

  getOrCreate(organizationId: string, warehouseId: string): Cart {
    const key = `${organizationId}:${warehouseId}`;
    const existing = this.carts.get(key);
    if (existing) return existing;
    const cart: Cart = {
      id: randomUUID(),
      organizationId,
      warehouseId,
      items: [],
    };
    this.carts.set(key, cart);
    return cart;
  }

  replaceItems(organizationId: string, warehouseId: string, items: CartLineInput[]) {
    if (items.some((x) => !x.productId || !Number.isInteger(x.quantity) || x.quantity <= 0)) {
      throw new Error("Invalid cart line");
    }
    const cart = this.getOrCreate(organizationId, warehouseId);
    cart.items = items;
    return cart;
  }

  clear(organizationId: string, warehouseId: string) {
    const cart = this.getOrCreate(organizationId, warehouseId);
    cart.items = [];
    return cart;
  }
}
