"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "../../../lib/session";

const labels: Record<string, string> = {
  PENDING: "جديد",
  CONFIRMED: "مؤكد",
  PROCESSING: "قيد التجهيز",
  READY: "جاهز للشحن",
  SHIPPED: "تم الشحن",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغي",
};

type Order = any;

export default function CustomerOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("جاري تحميل الطلب...");

  useEffect(() => {
    if (!id) return;
    apiFetch(`/orders/mine/${id}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || "تعذر تحميل الطلب");
        setOrder(data);
        setMessage("");
      })
      .catch((e) => setMessage(e.message));
  }, [id]);

  if (!order) return <main className="page"><div className="card light"><p>{message}</p></div></main>;

  return (
    <main className="page">
      <p className="eyebrow">{order.orderNumber}</p>
      <h1 className="small-title">تفاصيل الطلب</h1>
      <div className="card light">
        <p>الحالة الحالية</p>
        <h2>{labels[order.status] ?? order.status}</h2>
        <p>تاريخ الطلب: {new Date(order.createdAt).toLocaleString("ar-SA")}</p>
        <p>آخر تحديث: {new Date(order.updatedAt).toLocaleString("ar-SA")}</p>
      </div>

      <section className="section">
        <h2>المنتجات</h2>
        <div className="order-list">
          {order.items.map((item: any) => (
            <article className="order-card" key={item.id}>
              <div>
                <strong>{item.product.name}</strong>
                <p>{item.quantity} {item.product.unit} × {item.unitPrice} ر.س</p>
              </div>
              <strong>{item.subtotal} ر.س</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>تتبع الطلب</h2>
        <div className="timeline">
          {order.statusHistory.map((event: any) => (
            <article className="timeline-item" key={event.id}>
              <div className="timeline-dot" />
              <div>
                <strong>{labels[event.to] ?? event.to}</strong>
                <p>{event.note || "تم تحديث حالة الطلب"}</p>
                <small>{new Date(event.createdAt).toLocaleString("ar-SA")}</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card light totals">
        <div><span>الإجمالي قبل الضريبة</span><strong>{order.subtotal} ر.س</strong></div>
        <div><span>الشحن</span><strong>{order.shipping} ر.س</strong></div>
        <div><span>الضريبة</span><strong>{order.tax} ر.س</strong></div>
        <div className="total"><span>الإجمالي</span><strong>{order.total} ر.س</strong></div>
      </section>

      <a className="secondary" href="/orders">العودة إلى طلباتي</a>
    </main>
  );
}
