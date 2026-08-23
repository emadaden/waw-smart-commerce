const products = [
  { sku: "WAW-001", name: "زيت زيتون", unit: "كرتون", price: "100.00 ر.س", stock: "متوفر" },
  { sku: "WAW-002", name: "أرز", unit: "كيس", price: "—", stock: "سعر العميل بعد الدخول" },
  { sku: "WAW-003", name: "سكر", unit: "كرتون", price: "—", stock: "سعر العميل بعد الدخول" },
];

export default function Home() {
  return (
    <main className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">WAW SMART COMMERCE</p>
          <h1>تجارة الجملة أصبحت أذكى.</h1>
          <p className="lead">
            منصة واو للتجارة بالجملة: منتجات، أسعار خاصة، طلبات ومخزون في تجربة واحدة.
          </p>
          <div className="actions">
            <a className="primary" href="#products">تصفح المنتجات</a>
            <a className="secondary" href="/login">تسجيل الدخول</a>
          </div>
        </div>
        <div className="card">
          <span>حالة المنصة</span>
          <strong>جاهزة لبناء دورة البيع</strong>
          <small>الأسعار والمخزون النهائيان يحسمهما الخادم.</small>
        </div>
      </header>

      <section id="products" className="section">
        <div className="section-head">
          <h2>منتجات الجملة</h2>
          <span>أسعار مخصصة للعملاء</span>
        </div>
        <div className="grid">
          {products.map((p) => (
            <article className="product" key={p.sku}>
              <div className="placeholder" />
              <div>
                <small>{p.sku}</small>
                <h3>{p.name}</h3>
                <p>{p.unit}</p>
                <strong>{p.price}</strong>
                <span className="stock">{p.stock}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
