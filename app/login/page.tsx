"use client";

import { FormEvent, useState } from "react";
import { saveSession } from "../../lib/session";

export default function Login() {
  const [email, setEmail] = useState("admin@waw.example");
  const [password, setPassword] = useState("change-me");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("جارٍ تسجيل الدخول...");
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1"}/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed");
      saveSession(data);
      setMessage(`مرحباً ${data.user.email}`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "حدث خطأ");
    }
  }

  return (
    <main className="auth">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">WAW SMART COMMERCE</p>
        <h1>دخول العملاء</h1>
        <label>البريد الإلكتروني</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
        <label>كلمة المرور</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
        <button type="submit">دخول</button>
        <p className="note">{message}</p>
        <p className="note">حساب التطوير الحالي فقط: admin@waw.example / change-me</p>
      </form>
    </main>
  );
}
