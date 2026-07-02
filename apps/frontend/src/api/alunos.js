import api from "./client.js";

export const alunosApi = {
  listar: (params) => api.get("/alunos", { params }).then((r) => r.data),
  buscar: (id) => api.get(`/alunos/${id}`).then((r) => r.data),
  criar: (dados) => api.post("/alunos", dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/alunos/${id}`, dados).then((r) => r.data),
  remover: (id) => api.delete(`/alunos/${id}`).then((r) => r.data),
};
