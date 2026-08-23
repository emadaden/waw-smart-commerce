"use client";

import { useEffect, useState } from "react";
import { apiFetch, clearSession, getAccessToken } from "../../lib/session";

export default function Account() {
  const [user, setUser] = useState<{ email: string; role: string } | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      setMessage("سجل الدخول أولاً.");
      return;
    }
    apiFetch("/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || "Unauthorized");
        setUser(data);
      })
      .catch((e) => setMessage(e.message));
  }, []);

  function logout() {
    const refreshToken = localStorage.getItem("waw-refresh-token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1"}/auth/logout`, { method: "POST", headers: { "Content-Type": "application/json", ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}) }, body: JSON.stringify({ refreshToken }) }).finally(() => { clearSession(); window.location.href = "/login"; });
  }

  return (
    <main className="page">
      <p className="eyebrow">WAW SMART COMMERCE</p>
      <h1 className="small-title">حسابي</h1>
      {user ? (
        <div className="card light">
          <h2>{user.email}</h2>
          <p>الصلاحية: {user.role}</p>
          <div className="actions">
            <a className="secondary" href="/orders">طلباتي</a>
            <button onClick={logout}>تسجيل الخروج</button>
          </div>
        </div>
      ) : (
        <div className="card light"><p>{message}</p></div>
      )}
    </main>
  );
}
