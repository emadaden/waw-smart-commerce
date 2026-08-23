"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

export default function Payments() {
  const [orderId, setOrderId] = useState("");
  const [method, setMethod] = useState("MADA");
  const [message, setMessage] = useState("");

  async function createPayment() {
    const token = localStorage.getItem("waw-access-token");
    if (!token) return setMessage("سجل الدخول أولاً.");
    if (!orderId.trim()) return setMessage("أدخل رقم الطلب أولاً.");
    setMessage("جاري إنشاء عملية الدفع...");
    try {
      const response = await fetch(`${API}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({ orderId: orderId.trim(), method }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "تعذر إنشاء الدفع");
      setMessage(`تم إنشاء الدفع ${data.reference} بمبلغ ${data.amount.toFixed(2)} ريال — الحالة: ${data.status}`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "حدث خطأ");
    }
  }

  return (
    <main className="page">
      <p className="eyebrow">WAW SMART COMMERCE</p>
      <h1 className="small-title">الدفع الآمن</h1>
      <div className="card light">
        <label>معرّف الطلب</label>
        <input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="أدخل Order ID" />
        <label>طريقة الدفع</label>
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="MADA">مدى</option>
          <option value="CARD">Visa / Mastercard</option>
          <option value="APPLE_PAY">Apple Pay</option>
          <option value="STC_PAY">STC Pay</option>
          <option value="BANK_TRANSFER">تحويل بنكي</option>
        </select>
        <p className="note">المبلغ لا يُقبل من المتصفح؛ يتم احتسابه من إجمالي الطلب المحفوظ في الخادم.</p>
        <button onClick={createPayment}>إنشاء عملية دفع</button>
        <p className="note">{message}</p>
      </div>
    </main>
  );
}
