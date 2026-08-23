"use client";

import { useState } from "react";

export default function CheckoutPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    const token = localStorage.getItem("waw-access-token");
    if (!token) {
      setMessage("يجب تسجيل الدخول أولاً.");
      return;
    }

    setLoading(true);
    setMessage("جاري إنشاء الطلب...");
    try {
      const items = JSON.parse(localStorage.getItem("waw-cart") || "[]");
      const warehouseId = localStorage.getItem("waw-warehouse-id");

      if (!warehouseId) throw new Error("لم يتم اختيار المستودع.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1"}/checkout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "x-warehouse-id": warehouseId,
          },
          body: JSON.stringify({ items, shipping: 0 }),
        },
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Checkout failed");

      localStorage.removeItem("waw-cart");
      setMessage(`تم إنشاء الطلب بنجاح: ${data.orderNumber}`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <p className="eyebrow">WAW SMART COMMERCE</p>
      <h1 className="small-title">إتمام الطلب</h1>
      <div className="card light">
        <h2>مراجعة الطلب</h2>
        <p>سيتم احتساب السعر والمخزون على الخادم قبل إنشاء الطلب.</p>
        <button disabled={loading} onClick={submit}>
          {loading ? "جارٍ المعالجة..." : "تأكيد الطلب"}
        </button>
        <p className="note">{message}</p>
      </div>
    </main>
  );
}
