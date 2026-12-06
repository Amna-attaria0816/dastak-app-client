import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const TOKEN_KEY = "sahulat_token";

// One configured Axios instance used by the whole app
const api = axios.create({ baseURL: `${API_URL}/api` });

// Before every request: attach the JWT if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// After every response: if the token is rejected, clear it and go to the login page.
// A 401 from the login request itself just means "wrong password", so we ignore that one.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url?.includes("/auth/login");
    if (error.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem(TOKEN_KEY);
      if (!window.location.pathname.startsWith("/login")) window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

export default api;
