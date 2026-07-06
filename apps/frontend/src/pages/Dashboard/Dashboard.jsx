import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { dashboardApi } from "../../api/financeiro.js";
import { useAuth } from "../../hooks/useAuth.js";

function diasRestantes(dataISO) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const venc = new Date(dataISO);
  const diff = Math.round((venc - hoje) / (1000 * 60 * 60 * 24));
  return diff;
}

export default function Dashboard() {
  const { usuario } = useAuth();

  const { dados: resumo, carregando: carregandoResumo, erro: erroResumo, recarregar } = useApi(
    () => dashboardApi.resumo(),
    []
  );
  const { dados: aulasHoje, carregando: carregandoAulas } = useApi(
    () => dashboardApi.proximasAulas(),
    []
  );

  const carregando = carregandoResumo || carregandoAulas;

  const hojeFormatado = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <PageShell>
      <Topbar
        titulo="QUADRO DE CONTROLE"
        subtitulo={`Bem-vindo(a), ${usuario?.nome || ""}`}
      />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-10 octagon-bg">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">Quadro de Controle</h2>
            <p className="text-tertiary-container text-sm">
              Análise de performance — {hojeFormatado}
            </p>
          </div>
          <button
            onClick={recarregar}
            className="flex items-center gap-2 cursor-pointer bg-surface-container border border-outline-variant px-4 py-2 rounded-lg text-sm hover:bg-surface-variant transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            Atualizar
          </button>
        </div>

        {erroResumo ? (
          <EstadoErro mensagem={erroResumo} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando painel..." />
        ) : (
          <>
            {/* Cards de estatística */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <CardEstatistica
                icone="person"
                cor="text-primary"
                label="Alunos Ativos"
                valor={resumo?.alunosAtivos ?? "—"}
              />
              <CardEstatistica
                icone="fitness_center"
                cor="text-tertiary"
                label="Turmas Hoje"
                valor={resumo?.turmasHoje ?? "—"}
              />
              <CardEstatistica
                icone="trending_up"
                cor="text-primary"
                label="Turmas Ativas"
                valor={resumo?.turmasAtivas ?? "—"}
              />
            </div>

            <div>
              {/* Agenda de hoje */}
              <div className="lg:col-span-2 bg-surface-container border border-outline-variant rounded-xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h4 className="font-heading font-bold text-xl">Aulas de Hoje</h4>
                    <p className="text-on-surface-variant text-sm">Turmas programadas para hoje</p>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-primary px-2 py-0.5 bg-primary/10 border border-primary rounded">
                    Hoje
                  </span>
                </div>

                {!aulasHoje || aulasHoje.length === 0 ? (
                  <p className="text-on-surface-variant text-sm py-10 text-center">
                    Nenhuma turma cadastrada para hoje.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-outline-variant text-on-surface-variant text-xs uppercase tracking-widest">
                          <th className="py-3 font-normal">Modalidade</th>
                          <th className="py-3 font-normal">Instrutor</th>
                          <th className="py-3 font-normal">Horário</th>
                          <th className="py-3 font-normal">Vagas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/30">
                        {aulasHoje.map((turma) => (
                          <tr key={turma.id} className="hover:bg-surface-variant/30 transition-colors">
                            <td className="py-3">
                              <div className="flex items-center gap-3">
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: turma.modalidade?.cor || "#999" }}
                                />
                                <span className="font-bold">{turma.modalidade?.nome || turma.nome}</span>
                              </div>
                            </td>
                            <td className="py-3">{turma.professor?.nome || "—"}</td>
                            <td className="py-3">
                              {turma.horaInicio} – {turma.horaFim}
                            </td>
                            <td className="py-3">{turma.vagas}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}

function CardEstatistica({ icone, cor, label, valor, rotulo }) {
  return (
    <div className="bg-surface-container border border-outline-variant p-5 rounded-xl hover:border-primary transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 rounded-lg bg-surface-variant flex items-center justify-center">
          <span className={`material-symbols-outlined ${cor}`}>{icone}</span>
        </div>
        {rotulo && <span className="text-error text-xs">{rotulo}</span>}
      </div>
      <p className="text-on-surface-variant text-xs uppercase tracking-widest">{label}</p>
      <h3 className="font-heading text-3xl leading-tight mt-1">{valor}</h3>
    </div>
  );
}
