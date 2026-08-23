"use client";

import { useEffect, useState } from "react";
import { apiFetch, getAccessToken } from "../../lib/session";

const labels: Record<string, string> = {
  PENDING: "جديد",
  CONFIRMED: "مؤكد",
  PROCESSING: "قيد التجهيز",
  READY: "جاهز للشحن",
  SHIPPED: "تم الشحن",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغي",
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  createdAt: string;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState("جاري تحميل الطلبات...");

  useEffect(() => {
    if (!getAccessToken()) {
      setMessage("يجب تسجيل الدخول أولاً.");
      return;
    }
    apiFetch("/orders/mine")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || "تعذر تحميل الطلبات");
        setOrders(data);
        setMessage("");
      })
      .catch((e) => setMessage(e.message));
  }, []);

  return (
    <main className="page">
      <p className="eyebrow">WAW SMART COMMERCE</p>
      <h1 className="small-title">طلباتي</h1>
      {message ? <div className="card light"><p>{message}</p></div> : null}
      <div className="order-list">
        {orders.map((order) => (
          <a className="order-card" href={`/orders/${order.id}`} key={order.id}>
            <div>
              <p className="eyebrow">{order.orderNumber}</p>
              <h2>{labels[order.status] ?? order.status}</h2>
              <p>{new Date(order.createdAt).toLocaleString("ar-SA")}</p>
            </div>
            <strong>{order.total} ر.س</strong>
          </a>
        ))}
        {!orders.length && !message ? <div className="card light"><p>لا توجد طلبات حتى الآن.</p></div> : null}
      </div>
    </main>
  );
}
