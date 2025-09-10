import axios from "axios";

const API_BASE = import.meta.env.API_URL || "http://localhost:5000";

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

export function setAuthHeader(token) {
  api.defaults.headers.common.Authorization = token ? `Bearer ${token}` : "";
}
