import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { turmasApi } from "../../api/turmas.js";
import { alunosApi } from "../../api/alunos.js"; // Importado para buscar a lista global de alunos

export default function TurmaDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Estado para controlar o ID do aluno selecionado no formulário de matrícula
  const [alunoSelecionadoId, setAlunoSelecionadoId] = useState("");
  const [matriculando, setMatriculando] = useState(false);

  // Busca os dados específicos desta turma
  const { dados: turma, carregando, erro, recarregar } = useApi(() => turmasApi.buscar(id), [id]);
  
  // Busca a lista global de todos os alunos para popular o <select>
  const { dados: todosAlunos } = useApi(() => alunosApi.listar(), []);

  // Filtra a lista global tirando os alunos que já estão matriculados nesta turma
  const alunosDisponiveis = todosAlunos?.filter(
    (aluno) => !turma?.alunos?.some((jaMatriculado) => jaMatriculado.id === aluno.id)
  ) || [];

  // Turma atingiu o limite máximo de vagas configurado no cadastro
  const turmaLotada = Boolean(turma) && (turma.alunos?.length || 0) >= turma.vagas;

  // Função para vincular/matricular um aluno na turma
  async function aoMatricular(e) {
    e.preventDefault();
    if (!alunoSelecionadoId) return;
    if (turma && (turma.alunos?.length || 0) >= turma.vagas) {
      alert(`Turma lotada: limite de ${turma.vagas} vaga(s) já foi atingido.`);
      return;
    }

    try {
      setMatriculando(true);
      await turmasApi.matricular(id, alunoSelecionadoId);
      setAlunoSelecionadoId(""); // Reseta o select
      recarregar(); // Recarrega os dados da tela para atualizar a tabela e o contador de vagas
    } catch (err) {
      alert(err.response?.data?.erro || "Erro ao matricular o aluno. Verifique se a turma já está cheia.");
    } finally {
      setMatriculando(false);
    }
  }

  // Função para excluir a turma do sistema
  async function aoRemover() {
    if (!window.confirm(`Remover a turma "${turma.nome}" do sistema? Esta ação não pode ser desfeita.`)) return;
    try {
      await turmasApi.remover(id);
      navigate("/turmas");
    } catch (err) {
      alert("Erro ao remover a turma. Verifique se existem dependências.");
    }
  }

  // Função para remover a matrícula de um aluno desta turma
  async function aoDesmatricular(alunoId, nomeAluno) {
    if (!window.confirm(`Remover o aluno "${nomeAluno}" desta turma?`)) return;
    try {
      await turmasApi.desmatricular(id, alunoId);
      recarregar();
    } catch (err) {
      alert("Erro ao desmatricular o aluno.");
    }
  }

  const formatarNivel = (nivel) => {
    if (!nivel) return "—";
    return nivel.charAt(0).toUpperCase() + nivel.slice(1);
  };

  const formatarDiaSemana = (dia) => {
    const mapeamento = {
      seg: "Segunda-feira",
      ter: "Terça-feira",
      qua: "Quarta-feira",
      qui: "Quinta-feira",
      sex: "Sexta-feira",
      sab: "Sábado",
      dom: "Domingo"
    };
    return mapeamento[dia] || dia;
  };

  return (
    <PageShell>
      <Topbar titulo="Detalhes da Turma" subtitulo="Informações gerais, horários e alunos matriculados" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8">
        {erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando dados da turma..." />
        ) : (
          <>
            {/* Cabeçalho de Informações e Ações Rápidas */}
            <div className="flex flex-wrap justify-between items-center gap-4 bg-surface-container border border-outline-variant p-6 rounded-xl">
              <div>
                <span 
                  className="text-xs font-bold uppercase px-2.5 py-1 rounded-full"
                  style={{ 
                    backgroundColor: `${turma.modalidade?.cor || '#6750A4'}20`, 
                    color: turma.modalidade?.cor || '#6750A4' 
                  }}
                >
                  {turma.modalidade?.nome || "Modalidade"}
                </span>
                <h2 className="font-heading text-3xl font-bold uppercase tracking-tight mt-2">{turma.nome}</h2>
                <p className="text-on-surface-variant text-sm mt-1">
                  Instrutor: <strong className="text-on-surface">{turma.professor?.nome || "Não definido"}</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={aoRemover}
                  className="border border-error text-error cursor-pointer px-4 py-2 rounded-lg text-sm font-semibold hover:bg-error/10 transition-all flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                  Excluir Turma
                </button>
                <Link
                  to={`/turmas/${turma.id}/editar`}
                  className="bg-primary text-on-primary px-5 py-2 rounded-lg text-sm font-bold uppercase tracking-wider hover:brightness-110 transition-all flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                  Alterar Cadastro
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Coluna da Esquerda: Dados e Vagas */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold uppercase border-b border-outline-variant pb-3">
                    Ficha da Turma
                  </h3>
                  <div className="space-y-3.5">
                    <LinhaInfo label="Dia da Semana" valor={formatarDiaSemana(turma.diaSemana)} />
                    <LinhaInfo label="Horário" valor={`${turma.horaInicio?.slice(0, 5)} – ${turma.horaFim?.slice(0, 5)}`} />
                    <LinhaInfo label="Nível" valor={formatarNivel(turma.nivel)} />
                    <LinhaInfo label="Sala / Arena" valor={turma.sala || "—"} />
                    <LinhaInfo label="Status" valor={turma.ativa ? "Ativa" : "Inativa"} />
                  </div>
                </div>

                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold uppercase border-b border-outline-variant pb-3">
                    Ocupação de Vagas
                  </h3>
                  <div className="flex justify-between items-center bg-surface-container-lowest p-4 rounded-lg border border-outline-variant">
                    <div>
                      <p className="text-2xl font-bold font-heading">
                        {turma.alunos?.length || 0} / {turma.vagas}
                      </p>
                      <p className="text-xs text-on-surface-variant uppercase mt-0.5">Alunos Matriculados</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-primary">
                        {Math.max(0, turma.vagas - (turma.alunos?.length || 0))} disponíveis
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Coluna da Direita: Matrícula e Listagem de Alunos*/}
              <div className="lg:col-span-2 space-y-6">
                
                {/* ESTRUTURA ADICIONADA: Seção para Anexar/Matricular Aluno */}
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold uppercase border-b border-outline-variant pb-3">
                    Vincular Novo Aluno
                  </h3>
                  {turmaLotada ? (
                    <div className="bg-error/10 border border-error/30 text-error text-sm rounded-lg px-4 py-3">
                      Turma lotada: limite de {turma.vagas} vaga(s) já foi atingido. Remova um aluno ou aumente o número de vagas para matricular novos atletas.
                    </div>
                  ) : (
                    <form onSubmit={aoMatricular} className="flex flex-col sm:flex-row gap-3 items-end">
                      <div className="flex-1 w-full space-y-1.5">
                        <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">
                          Selecionar Aluno Atleta
                        </label>
                        <select
                          value={alunoSelecionadoId}
                          onChange={(e) => setAlunoSelecionadoId(e.target.value)}
                          className="w-full bg-surface-container-lowest border border-outline-variant focus:border-primary focus:ring-0 text-on-surface pl-4 pr-12 py-2.5 rounded-lg outline-none transition-all cursor-pointer text-sm"
                        >
                          <option value="">-- Selecione um aluno para matricular --</option>
                          {alunosDisponiveis.map((aluno) => (
                            <option key={aluno.id} value={aluno.id}>
                              {aluno.nome} ({aluno.email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="submit"
                        disabled={matriculando || !alunoSelecionadoId}
                        className="bg-primary text-on-primary cursor-pointer px-6 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider hover:brightness-110 transition-all disabled:opacity-50 h-[42px] whitespace-nowrap w-full sm:w-auto flex items-center justify-center gap-2"
                      >
                        <span className="material-symbols-outlined text-sm">person_add</span>
                        {matriculando ? "Matriculando..." : "Matricular Atleta"}
                      </button>
                    </form>
                  )}
                </div>

                {/* Listagem de Alunos Cadastrados na Turma */}
                <div className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden">
                  <div className="p-6 border-b border-outline-variant flex justify-between items-center">
                    <h3 className="font-heading text-lg font-bold uppercase">Alunos Matriculados</h3>
                    <span className="text-xs bg-surface-variant text-on-surface-variant px-2.5 py-1 rounded-md font-semibold">
                      {turma.alunos?.length || 0} Atleta(s)
                    </span>
                  </div>

                  {!turma.alunos || turma.alunos.length === 0 ? (
                    <div className="p-8 text-center text-on-surface-variant text-sm">
                      Nenhum aluno matriculado nesta turma até o momento.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-surface-container-high border-b border-outline-variant text-on-surface-variant text-xs uppercase tracking-wider">
                            <th className="py-3 px-6 font-bold">Aluno</th>
                            <th className="py-3 px-6 font-bold">Celular</th>
                            <th className="py-3 px-6 font-bold text-right">Ação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/30">
                          {turma.alunos.map((aluno) => (
                            <tr key={aluno.id} className="hover:bg-surface-variant/30 transition-colors">
                              <td className="py-4 px-6">
                                <Link to={`/alunos/${aluno.id}`} className="font-bold hover:text-primary transition-colors">
                                  {aluno.nome}
                                </Link>
                                <p className="text-xs text-on-surface-variant">{aluno.email}</p>
                              </td>
                              <td className="py-4 px-6 text-on-surface-variant">
                                {aluno.celular || "—"}
                              </td>
                              <td className="py-4 px-6 text-right">
                                <button
                                  onClick={() => aoDesmatricular(aluno.id, aluno.nome)}
                                  className="text-xs border border-outline-variant px-2.5 py-1.5 rounded hover:bg-error hover:text-on-error hover:border-error transition-all cursor-pointer font-semibold text-on-surface-variant"
                                  title="Remover aluno da turma"
                                >
                                  Remover
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}

function LinhaInfo({ label, valor }) {
  return (
    <div className="flex justify-between items-center border-b border-outline-variant/20 pb-2 last:border-none last:pb-0">
      <span className="text-on-surface-variant text-xs uppercase tracking-wider">{label}</span>
      <span className="text-sm font-semibold text-on-surface">{valor}</span>
    </div>
  );
}