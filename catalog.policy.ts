export interface ProductSearch {
  q?: string;
  categoryId?: string;
  activeOnly?: boolean;
}

export function matchesProduct(
  product: { name: string; sku: string; categoryId?: string; active: boolean },
  filter: ProductSearch,
): boolean {
  if (filter.activeOnly !== false && !product.active) return false;
  if (filter.categoryId && product.categoryId !== filter.categoryId) return false;

  if (!filter.q) return true;

  const q = filter.q.toLowerCase().trim();
  return (
    product.name.toLowerCase().includes(q) ||
    product.sku.toLowerCase().includes(q)
  );
}
