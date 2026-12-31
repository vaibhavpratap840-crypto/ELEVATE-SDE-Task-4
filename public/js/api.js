const API_BASE = "/api";
const TOKEN_KEY = "credvault_admin_token";

function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setAdminToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function requireAdminAuth() {
  if (!getAdminToken()) {
    window.location.href = "/admin/login/";
    return false;
  }
  return true;
}

function logoutAdmin() {
  clearAdminToken();
  window.location.href = "/admin/login/";
}

async function apiRequest(endpoint, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (options.auth) {
    const token = getAdminToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && options.auth) {
    clearAdminToken();
    window.location.href = "/admin/login/";
    throw new Error(data.message || "Unauthorized");
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

function formatDate(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusBadge(status) {
  const cls = String(status || "").toLowerCase();
  return `<span class="badge badge-${cls}">${status}</span>`;
}
