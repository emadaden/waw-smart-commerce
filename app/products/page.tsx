import { apiGet } from "../../lib/api";

type Product = {
  id: string;
  sku: string;
  name: string;
  unit: string;
  category?: { name: string } | null;
};

export default async function Products() {
  let products: Product[] = [];
  let error = "";

  try {
    products = await apiGet<Product[]>("/products");
  } catch {
    error = "تعذر الاتصال بخدمة المنتجات حالياً.";
  }

  return (
    <main className="page">
      <p className="eyebrow">WAW SMART COMMERCE</p>
      <h1 className="small-title">المنتجات</h1>
      {error ? <div className="error">{error}</div> : null}
      <div className="grid">
        {products.map((p) => (
          <article className="product" key={p.id}>
            <div className="placeholder" />
            <small>{p.sku}</small>
            <h3>{p.name}</h3>
            <p>{p.category?.name ?? "بدون تصنيف"} · {p.unit}</p>
            <a className="primary" href={`/products/${p.id}`}>عرض المنتج</a>
          </article>
        ))}
        {!products.length && !error ? <p>لا توجد منتجات حالياً.</p> : null}
      </div>
    </main>
  );
}
