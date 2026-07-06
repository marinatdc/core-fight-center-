import api from "./client.js";

export const dashboardApi = {
  resumo: () => api.get("/dashboard/resumo").then((r) => r.data),
  proximasAulas: () => api.get("/dashboard/proximas-aulas").then((r) => r.data),
};