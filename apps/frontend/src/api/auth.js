import api from "./client.js";

export const authApi = {
  login: (email, senha) => api.post("/auth/login", { email, senha }).then((r) => r.data),
  register: (dados) => api.post("/auth/register", dados).then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data),
};
