import { apiGet } from "../../../lib/api";

type Product = {
  id: string;
  sku: string;
  name: string;
  description?: string | null;
  unit: string;
  category?: { name: string } | null;
};

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let product: Product | null = null;

  try {
    product = await apiGet<Product>(`/products/${id}`);
  } catch {
    product = null;
  }

  if (!product) {
    return <main className="page"><h1 className="small-title">المنتج غير موجود</h1></main>;
  }

  return (
    <main className="page">
      <div className="detail">
        <div className="placeholder large" />
        <div>
          <p className="eyebrow">{product.sku}</p>
          <h1 className="small-title">{product.name}</h1>
          <p className="lead">{product.description ?? "منتج جملة من منصة واو."}</p>
          <p>{product.category?.name ?? "بدون تصنيف"} · {product.unit}</p>
          <button>أضف إلى السلة</button>
          <p className="note">السعر النهائي والمخزون يحددهما الخادم حسب حساب العميل.</p>
        </div>
      </div>
    </main>
  );
}
