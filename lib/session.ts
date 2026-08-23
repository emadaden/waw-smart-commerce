const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("waw-access-token");
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("waw-refresh-token");
}

export function saveSession(data: { accessToken: string; refreshToken: string }) {
  localStorage.setItem("waw-access-token", data.accessToken);
  localStorage.setItem("waw-refresh-token", data.refreshToken);
}

export function clearSession() {
  localStorage.removeItem("waw-access-token");
  localStorage.removeItem("waw-refresh-token");
}

export async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  const response = await fetch(`${API}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) {
    clearSession();
    return false;
  }
  const data = await response.json();
  saveSession(data);
  return true;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response = await fetch(`${API}${path}`, { ...init, headers });
  if (response.status !== 401 || !getRefreshToken()) return response;

  const refreshed = await refreshSession();
  if (!refreshed) return response;

  const retryHeaders = new Headers(init.headers);
  retryHeaders.set("Authorization", `Bearer ${getAccessToken()}`);
  return fetch(`${API}${path}`, { ...init, headers: retryHeaders });
}
