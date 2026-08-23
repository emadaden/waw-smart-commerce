"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";
const labels: Record<string, string> = { PENDING:"جديد", CONFIRMED:"مؤكد", PROCESSING:"قيد التجهيز", READY:"جاهز للشحن", SHIPPED:"تم الشحن", DELIVERED:"تم التسليم", CANCELLED:"ملغي" };

type Order = any;

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("جاري التحميل...");

  async function load() {
    const token = localStorage.getItem("waw-access-token");
    const response = await fetch(`${API}/admin/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json();
    if (!response.ok) return setMessage(data.message || "تعذر تحميل الطلب");
    setOrder(data); setMessage("");
  }
  useEffect(() => { if (id) load(); }, [id]);

  if (!order) return <main className="page"><div className="card light"><p>{message}</p></div></main>;
  return (
    <main className="page">
      <p className="eyebrow">{order.orderNumber}</p>
      <h1 className="small-title">تفاصيل الطلب</h1>
      <div className="card light">
        <h2>{order.organization.name}</h2>
        <p>الحالة: <strong>{labels[order.status] ?? order.status}</strong></p>
        <p>الإجمالي: <strong>{order.total} ر.س</strong></p>
      </div>
      <section className="section">
        <h2>المنتجات</h2>
        <div className="order-list">
          {order.items.map((item: any) => <article className="order-card" key={item.id}><div><strong>{item.product.name}</strong><p>{item.quantity} × {item.unitPrice} ر.س</p></div><strong>{item.subtotal} ر.س</strong></article>)}
        </div>
      </section>
      <section className="section">
        <h2>سجل الحالة</h2>
        <div className="order-list">
          {order.statusHistory.map((event: any) => <article className="order-card" key={event.id}><div><strong>{labels[event.to] ?? event.to}</strong><p>{event.note || "بدون ملاحظة"}</p></div><small>{new Date(event.createdAt).toLocaleString("ar-SA")}</small></article>)}
        </div>
      </section>
      <a className="secondary" href="/admin/orders">العودة للطلبات</a>
    </main>
  );
}
