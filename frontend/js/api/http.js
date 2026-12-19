/* ==========================================================================
   Floral El Afghani — Real HTTP REST Adapter
   Exact same async signatures as mock.js using fetch + credentials: 'include'.
   ========================================================================== */

import { CONFIG } from "../config.js";
import { ApiError } from "./errors.js";

async function request(path, options = {}) {
  const res = await fetch(`${CONFIG.API_BASE}${path}`, {
    credentials: "include",
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {})
    },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.code || `HTTP_${res.status}`,
      data.message || `Erreur serveur (${res.status}).`,
      data.fields || null
    );
  }
  return data;
}

export const getProducts = (params = {}) => request(`/products?${new URLSearchParams(params).toString()}`);
export const getProduct = (idOrSlug) => request(`/products/${encodeURIComponent(idOrSlug)}`);
export const getCategoryCounts = () => request("/products/counts");
export const getFeaturedProducts = () => request("/products/featured");
export const getReviews = () => request("/reviews");
export const getSettingsPublic = () => request("/settings/public");

export const register = (data) => request("/auth/register", { method: "POST", body: JSON.stringify(data) });
export const login = (data) => request("/auth/login", { method: "POST", body: JSON.stringify(data) });
export const logout = () => request("/auth/logout", { method: "POST" });
export const getMe = () => request("/me");

export const createOrder = (data) => request("/orders", { method: "POST", body: JSON.stringify(data) });
export const trackOrder = ({ number, phone }) =>
  request(`/orders/${encodeURIComponent(number)}?phone=${encodeURIComponent(phone)}`);
export const getMyOrders = () => request("/me/orders");

export const getAdminStats = () => request("/admin/stats");
export const listAdminProducts = () => request("/admin/products");
export const createProduct = (data) => request("/admin/products", { method: "POST", body: JSON.stringify(data) });
export const updateProduct = (id, data) =>
  request(`/admin/products/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteProduct = (id) => request(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
export const uploadImage = (file) => {
  const fd = new FormData();
  fd.append("file", file);
  return request("/admin/uploads", { method: "POST", body: fd });
};
export const listAdminOrders = (params = {}) => request(`/admin/orders?${new URLSearchParams(params).toString()}`);
export const getAdminOrder = (id) => request(`/admin/orders/${encodeURIComponent(id)}`);
export const updateOrderStatus = (id, data) =>
  request(`/admin/orders/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify(data) });
export const listAdminCustomers = () => request("/admin/customers");
export const listLogs = (params = {}) => request(`/admin/logs?${new URLSearchParams(params).toString()}`);
export const exportLogsCsv = async () => {
  const res = await fetch(`${CONFIG.API_BASE}/admin/logs/export`, { credentials: "include" });
  if (!res.ok) throw new ApiError(res.status, "EXPORT_FAILED", "Export impossible.");
  return res.text();
};
export const getSettings = () => request("/admin/settings");
export const updateSettings = (data) => request("/admin/settings", { method: "PUT", body: JSON.stringify(data) });
