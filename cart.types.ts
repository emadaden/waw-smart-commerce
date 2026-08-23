export interface CartLineInput {
  productId: string;
  quantity: number;
}

export interface Cart {
  id: string;
  organizationId: string;
  warehouseId: string;
  items: CartLineInput[];
}
