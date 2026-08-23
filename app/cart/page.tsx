"use client";

import { useEffect, useState } from "react";

type Line = { productId: string; quantity: number };

export default function CartPage() {
  const [items, setItems] = useState<Line[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("waw-cart");
    if (raw) setItems(JSON.parse(raw));
  }, []);

  async function sync() {
    const token = localStorage.getItem("waw-access-token");
    const warehouseId = localStorage.getItem("waw-warehouse-id");
    if (!token || !warehouseId) {
      setMessage("سجل الدخول واختر المستودع أولاً.");
      return;
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1"}/cart`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "x-warehouse-id": warehouseId,
        },
        body: JSON.stringify({ items }),
      },
    );

    setMessage(response.ok ? "تمت مزامنة السلة." : "تعذرت مزامنة السلة.");
  }

  function clear() {
    setItems([]);
    localStorage.removeItem("waw-cart");
  }

  return (
    <main className="page">
      <p className="eyebrow">WAW SMART COMMERCE</p>
      <h1 className="small-title">السلة</h1>
      {items.length === 0 ? (
        <div className="card light"><h2>السلة فارغة</h2><p>أضف منتجات من صفحة المنتجات.</p></div>
      ) : (
        <div className="card light">
          {items.map((x) => (
            <div className="cart-row" key={x.productId}>
              <span>{x.productId}</span><strong>{x.quantity}</strong>
            </div>
          ))}
          <div className="actions">
            <button onClick={sync}>مزامنة السلة</button>
            <button onClick={clear}>تفريغ السلة</button>
            <a className="secondary" href="/checkout">إتمام الطلب</a>
          </div>
          <p className="note">{message}</p>
        </div>
      )}
    </main>
  );
}
