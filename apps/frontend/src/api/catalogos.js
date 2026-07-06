import api from "./client.js";

export const modalidadesApi = {
  listar: () => api.get("/modalidades").then((r) => r.data),
  criar: (dados) => api.post("/modalidades", dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/modalidades/${id}`, dados).then((r) => r.data),
  remover: (id) => api.delete(`/modalidades/${id}`).then((r) => r.data),
};

export const planosApi = {
  listar: () => api.get("/planos").then((r) => r.data),
  criar: (dados) => api.post("/planos", dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/planos/${id}`, dados).then((r) => r.data),
  remover: (id) => api.delete(`/planos/${id}`).then((r) => r.data),
};

export const professoresApi = {
  listar: () => api.get("/professores").then((r) => r.data),
  buscar: (id) => api.get(`/professores/${id}`).then((r) => r.data),
  criar: (dados) => api.post("/professores", dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/professores/${id}`, dados).then((r) => r.data),
  remover: (id) => api.delete(`/professores/${id}`).then((r) => r.data),
};