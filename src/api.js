const API_BASE = "http://localhost:8080";

function getAuth() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return {};
  return {
    "X-User-Id": String(user.id),
    "X-User-Role": String(user.rol).toUpperCase()
  };
}

export async function apiFetch(path, opts = {}) {
  const headers = Object.assign({"Content-Type":"application/json"}, getAuth(), opts.headers || {});
  const res = await fetch(API_BASE + path, {...opts, headers});
  const text = await res.text();
  let body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = new Error(body?.error || body?.message || res.statusText);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}
