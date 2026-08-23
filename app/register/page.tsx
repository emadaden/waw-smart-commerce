"use client";

import { FormEvent, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

export default function Register() {
  const [form, setForm] = useState({
    companyName: "", contactName: "", email: "", phone: "", taxNumber: "",
  });
  const [message, setMessage] = useState("");

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("جاري إرسال طلب فتح الحساب...");
    try {
      const response = await fetch(`${API}/customers/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "تعذر إرسال الطلب");
      setMessage(`تم استلام طلبكم. رقم الطلب: ${data.id}`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "حدث خطأ");
    }
  }

  return (
    <main className="auth">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">WAW SMART COMMERCE</p>
        <h1>فتح حساب شركة</h1>
        <label>اسم الشركة</label>
        <input required value={form.companyName} onChange={(e) => update("companyName", e.target.value)} />
        <label>اسم المسؤول</label>
        <input required value={form.contactName} onChange={(e) => update("contactName", e.target.value)} />
        <label>البريد الإلكتروني</label>
        <input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
        <label>رقم الجوال</label>
        <input required value={form.phone} onChange={(e) => update("phone", e.target.value)} />
        <label>الرقم الضريبي (اختياري)</label>
        <input value={form.taxNumber} onChange={(e) => update("taxNumber", e.target.value)} />
        <button type="submit">إرسال طلب التسجيل</button>
        <p className="note">{message}</p>
      </form>
    </main>
  );
}
