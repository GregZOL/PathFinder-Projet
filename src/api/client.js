import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Helper POST that optionally attaches the auth token (demo token otherwise).
 */
export async function apiPost(path, body = {}, { withAuth = true } = {}) {
  const headers = {};

  if (withAuth) {
    const token =
      localStorage.getItem("pf_token") || import.meta.env.VITE_PATHFINDER_API_TOKEN;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await api.post(path, body, { headers });
  return res.data;
}
