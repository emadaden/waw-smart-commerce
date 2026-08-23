"use client";

import { FormEvent, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

export default function AcceptInvitation() {
  const params = useSearchParams();
  const token = useMemo(() => params.get("token") ?? "", [params]);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("جاري إنشاء الحساب...");
    const response = await fetch(`${API}/auth/invitations/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, name, password }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message || "تعذر إنشاء الحساب");
      return;
    }
    setMessage("تم إنشاء حساب شركتكم بنجاح. يمكنكم الآن تسجيل الدخول.");
  }

  return (
    <main className="auth">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">WAW SMART COMMERCE</p>
        <h1>تفعيل حساب الشركة</h1>
        <label>اسم المستخدم</label>
        <input required value={name} onChange={(e) => setName(e.target.value)} />
        <label>كلمة المرور</label>
        <input required minLength={12} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={!token} type="submit">إنشاء الحساب</button>
        <p className="note">يجب أن تكون كلمة المرور 12 حرفًا على الأقل.</p>
        {message ? <p className="note">{message}</p> : null}
      </form>
    </main>
  );
}
