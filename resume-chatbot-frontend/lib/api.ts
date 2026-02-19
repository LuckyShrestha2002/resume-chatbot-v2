import axios from "axios";
import Cookies from "js-cookie";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login if on admin page
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
        Cookies.remove("token");
        window.location.href = "/admin/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth API ───────────────────────────────
export const authAPI = {
  login: (email: string, password: string) =>
    api.post("/api/auth/login", { email, password }),
};

// ─── Resume API ─────────────────────────────
export const resumeAPI = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/api/resume/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getActive: () => api.get("/api/resume/active"),
  list: () => api.get("/api/resume/list"),
  activate: (id: string) => api.put(`/api/resume/${id}/activate`),
  delete: (id: string) => api.delete(`/api/resume/${id}`),
};

// ─── Chat API ───────────────────────────────
export const chatAPI = {
  send: (message: string, session_id?: string) =>
    api.post("/api/chat", { message, session_id }),
  history: (session_id: string) =>
    api.get(`/api/chat/history/${session_id}`),
};

// ─── Analytics API ──────────────────────────
export const analyticsAPI = {
  stats: () => api.get("/api/analytics/stats"),
  sessions: (page: number = 1) =>
    api.get(`/api/analytics/sessions?page=${page}`),
};
