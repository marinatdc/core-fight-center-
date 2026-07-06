import api from "./client.js";

export const turmasApi = {
  listar: (params) => api.get("/turmas", { params }).then((r) => r.data),
  buscar: (id) => api.get(`/turmas/${id}`).then((r) => r.data),
  criar: (dados) => api.post("/turmas", dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/turmas/${id}`, dados).then((r) => r.data),
  remover: (id) => api.delete(`/turmas/${id}`).then((r) => r.data),
  matricular: (id, alunoId) => api.post(`/turmas/${id}/alunos`, { alunoId }).then((r) => r.data),
  desmatricular: (id, alunoId) => api.delete(`/turmas/${id}/alunos/${alunoId}`).then((r) => r.data),
  
};
