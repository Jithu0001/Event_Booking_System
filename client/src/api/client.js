import axios from "axios";
import { sessionStore, SESSION_EXPIRED_EVENT } from "../utils/session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const session = sessionStore.read();
  if (session?.token) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
});

// An expired or invalid token comes back as 401 from protected routes.
// Login/register 401s are ordinary form errors, so they are left alone.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCall = url.startsWith("/auth/");
    if (error.response?.status === 401 && !isAuthCall) {
      sessionStore.clear();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

export default api;
