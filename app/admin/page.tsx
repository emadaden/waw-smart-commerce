export default function Admin() {
  return (
    <main className="page">
      <p className="eyebrow">WAW COMMAND CENTER</p>
      <h1 className="small-title">لوحة الإدارة</h1>
      <div className="dashboard">
        <div className="metric"><span>المبيعات اليوم</span><strong>—</strong></div>
        <div className="metric"><span>الطلبات الجديدة</span><strong>—</strong></div>
        <div className="metric"><span>تنبيهات المخزون</span><strong>—</strong></div>
        <div className="metric"><span>هامش الربح</span><strong>—</strong></div>
      </div>
      <div className="card light">
        <h2>مركز العمليات</h2>
        <p>إدارة دورة الطلبات ومتابعة العملاء والمخزون من مكان واحد.</p>
        <div className="actions">
          <a className="primary" href="/admin/orders">إدارة الطلبات</a>
          <a className="secondary" href="/admin/customers">طلبات العملاء</a>
        </div>
      </div>
    </main>
  );
}
