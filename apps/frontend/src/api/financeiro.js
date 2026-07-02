import api from "./client.js";

export const pagamentosApi = {
  listar: (params) => api.get("/pagamentos", { params }).then((r) => r.data),
  resumo: () => api.get("/pagamentos/resumo").then((r) => r.data),
  criar: (dados) => api.post("/pagamentos", dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/pagamentos/${id}`, dados).then((r) => r.data),
  confirmar: (id, formaPagamento) =>
    api.patch(`/pagamentos/${id}/confirmar`, { formaPagamento }).then((r) => r.data),
};

export const dashboardApi = {
  resumo: () => api.get("/dashboard/resumo").then((r) => r.data),
  proximasAulas: () => api.get("/dashboard/proximas-aulas").then((r) => r.data),
};
