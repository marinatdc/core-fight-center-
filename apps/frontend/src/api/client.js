import axios from "axios";

// Em dev, o backend Express roda em http://localhost:3000 (ver apps/backend/.env -> EXPRESS_PORT).
// Pode ser sobrescrito criando um .env na raiz do frontend com VITE_API_URL=http://seu-host:porta/api
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

const TOKEN_KEY = "cfc_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

// Anexa o Bearer token (quando existir) em toda requisição.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Se o backend responder 401, o token é inválido/expirou: limpamos a sessão local.
// Quem escuta esse evento (AuthContext) decide redirecionar para o login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setToken(null);
      window.dispatchEvent(new CustomEvent("cfc:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default api;
