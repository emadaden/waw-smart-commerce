"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";
const next: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY", "CANCELLED"],
  READY: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};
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
  organization: { name: string };
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("جاري تحميل الطلبات...");

  async function load() {
    const token = localStorage.getItem("waw-access-token");
    if (!token) return setMessage("يجب تسجيل الدخول بحساب إداري.");
    const query = filter ? `?status=${filter}` : "";
    const response = await fetch(`${API}/admin/orders${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) return setMessage(data.message || "تعذر تحميل الطلبات");
    setOrders(data);
    setMessage("");
  }

  async function transition(id: string, status: string) {
    const token = localStorage.getItem("waw-access-token");
    const response = await fetch(`${API}/admin/orders/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    if (!response.ok) return setMessage(data.message || "تعذر تغيير حالة الطلب");
    await load();
  }

  useEffect(() => { load(); }, [filter]);

  return (
    <main className="page">
      <p className="eyebrow">WAW COMMAND CENTER</p>
      <h1 className="small-title">إدارة الطلبات</h1>

      <div className="actions">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">كل الطلبات</option>
          {Object.keys(labels).map((status) => <option key={status} value={status}>{labels[status]}</option>)}
        </select>
        <a className="secondary" href="/admin">لوحة الإدارة</a>
      </div>

      {message ? <div className="card light"><p>{message}</p></div> : null}

      <div className="order-list">
        {orders.map((order) => (
          <article className="order-card" key={order.id}>
            <div>
              <p className="eyebrow">{order.orderNumber}</p>
              <h2>{order.organization.name}</h2>
              <p>{labels[order.status] ?? order.status} · {new Date(order.createdAt).toLocaleString("ar-SA")}</p>
            </div>
            <div>
              <strong>{order.total} ر.س</strong>
              <div className="actions">
                {(next[order.status] ?? []).map((status) => (
                  <button key={status} onClick={() => transition(order.id, status)}>
                    {labels[status]}
                  </button>
                ))}
                <a className="secondary" href={`/admin/orders/${order.id}`}>التفاصيل</a>
              </div>
            </div>
          </article>
        ))}
        {!orders.length && !message ? <div className="card light"><p>لا توجد طلبات.</p></div> : null}
      </div>
    </main>
  );
}
