"use client";

import { useEffect, useState } from "react";

type Application = {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  taxNumber?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
};

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

export default function AdminCustomersPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [message, setMessage] = useState("جاري تحميل طلبات العملاء...");

  async function load() {
    const token = localStorage.getItem("waw-access-token");
    if (!token) {
      setMessage("يجب تسجيل الدخول بحساب إداري.");
      return;
    }

    try {
      const response = await fetch(`${API}/admin/customers/applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "تعذر التحميل");
      setItems(data);
      setMessage("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "حدث خطأ");
    }
  }

  async function createInvitation(id: string) {
    const token = localStorage.getItem("waw-access-token");
    const response = await fetch(`${API}/admin/customers/applications/${id}/invitation`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message || "تعذر إنشاء دعوة الدخول");
      return;
    }
    const url = `${window.location.origin}/invite/accept?token=${encodeURIComponent(data.token)}`;
    await navigator.clipboard?.writeText(url);
    setMessage(`تم إنشاء دعوة صالحة حتى ${new Date(data.expiresAt).toLocaleString("ar-SA")}. تم نسخ الرابط.`);
  }

  async function update(id: string, status: Application["status"]) {
    const token = localStorage.getItem("waw-access-token");
    const response = await fetch(`${API}/admin/customers/applications/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.message || "تعذر تحديث الحالة");
      return;
    }

    await load();
  }

  useEffect(() => { load(); }, []);

  return (
    <main className="page">
      <p className="eyebrow">WAW ADMIN</p>
      <h1 className="small-title">طلبات فتح حسابات الشركات</h1>

      {message ? <div className="card light"><p>{message}</p></div> : null}

      <div className="order-list">
        {items.map((item) => (
          <article className="order-card" key={item.id}>
            <div>
              <p className="eyebrow">{item.status}</p>
              <h2>{item.companyName}</h2>
              <p>{item.contactName} · {item.phone}</p>
              <p>{item.email}</p>
              {item.taxNumber ? <p>الرقم الضريبي: {item.taxNumber}</p> : null}
            </div>
            <div className="actions">
              <button onClick={() => update(item.id, "APPROVED")}>اعتماد</button>
              {item.status === "APPROVED" ? <button onClick={() => createInvitation(item.id)}>إنشاء دعوة المدير</button> : null}
              <button onClick={() => update(item.id, "REJECTED")}>رفض</button>
            </div>
          </article>
        ))}
        {!items.length && !message ? (
          <div className="card light"><p>لا توجد طلبات.</p></div>
        ) : null}
      </div>
    </main>
  );
}
