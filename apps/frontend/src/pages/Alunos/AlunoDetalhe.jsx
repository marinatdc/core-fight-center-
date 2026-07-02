import { Link, useNavigate, useParams } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro, StatusBadge } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { alunosApi } from "../../api/alunos.js";

export default function AlunoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dados: aluno, carregando, erro, recarregar } = useApi(() => alunosApi.buscar(id), [id]);

  async function aoRemover() {
    if (!window.confirm(`Remover ${aluno.nome} do sistema? Esta ação não pode ser desfeita.`)) return;
    await alunosApi.remover(id);
    navigate("/alunos");
  }

  return (
    <PageShell>
      <Topbar titulo="Perfil do Aluno" subtitulo="Detalhes, plano e presenças" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8">
        {erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando perfil..." />
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Resumo / Perfil */}
              <div className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col items-center text-center space-y-4">
                <div className="w-32 h-32 rounded-full bg-surface-variant flex items-center justify-center font-heading text-5xl text-primary uppercase">
                  {aluno.nome?.[0]}
                </div>
                <div>
                  <h2 className="font-heading text-2xl uppercase italic">{aluno.nome}</h2>
                  <p className="text-on-surface-variant text-sm">{aluno.email}</p>
                  <p className="text-on-surface-variant text-sm">{aluno.celular}</p>
                </div>
                <StatusBadge status={aluno.status} />
                <div className="flex gap-3 w-full pt-4">
                  <Link
                    to={`/alunos/${id}/editar`}
                    className="flex-1 bg-error py-3 rounded-lg text-sm font-bold uppercase tracking-wider text-on-error text-center hover:brightness-110 transition-all"
                  >
                    Editar Perfil
                  </Link>
                  <button
                    onClick={aoRemover}
                    className="w-12 h-12 border border-outline-variant rounded-lg flex items-center justify-center hover:bg-error/10 hover:text-error transition-all"
                    title="Remover aluno"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Plano */}
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg uppercase border-b border-outline-variant pb-3">
                    Plano
                  </h3>
                  <LinhaInfo label="Plano ativo" valor={aluno.plano?.nome || "Nenhum plano associado"} />
                  <LinhaInfo
                    label="Valor"
                    valor={
                      aluno.plano
                        ? `R$ ${Number(aluno.plano.valor).toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                          })}`
                        : "—"
                    }
                  />
                  <LinhaInfo label="Dia de vencimento" valor={aluno.diaVencimento || "—"} />
                </div>

                {/* Modalidades e Turmas */}
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg uppercase border-b border-outline-variant pb-3">
                    Modalidades
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(aluno.modalidades || []).map((m) => (
                      <span
                        key={m.id}
                        className="text-xs px-3 py-1 rounded-full border border-outline-variant"
                        style={{ borderColor: m.cor, color: m.cor }}
                      >
                        {m.nome}
                      </span>
                    ))}
                    {(!aluno.modalidades || aluno.modalidades.length === 0) && (
                      <p className="text-sm text-on-surface-variant">Nenhuma modalidade vinculada.</p>
                    )}
                  </div>
                  <h3 className="font-heading text-lg uppercase border-b border-outline-variant pb-3 pt-2">
                    Turmas
                  </h3>
                  <div className="space-y-2">
                    {(aluno.turmas || []).map((t) => (
                      <div key={t.id} className="text-sm flex justify-between">
                        <span>{t.nome}</span>
                        <span className="text-on-surface-variant">
                          {t.diaSemana} · {t.horaInicio}
                        </span>
                      </div>
                    ))}
                    {(!aluno.turmas || aluno.turmas.length === 0) && (
                      <p className="text-sm text-on-surface-variant">Sem turmas vinculadas.</p>
                    )}
                  </div>
                </div>

                {/* Pagamentos */}
                <div className="md:col-span-2 bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg uppercase border-b border-outline-variant pb-3">
                    Histórico de Pagamentos
                  </h3>
                  {(aluno.pagamentos || []).length === 0 ? (
                    <p className="text-sm text-on-surface-variant">Nenhum pagamento registrado.</p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-on-surface-variant text-xs uppercase tracking-widest">
                          <th className="py-2 font-normal">Referência</th>
                          <th className="py-2 font-normal">Vencimento</th>
                          <th className="py-2 font-normal">Valor</th>
                          <th className="py-2 font-normal">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/30">
                        {aluno.pagamentos.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2">{p.referencia || "—"}</td>
                            <td className="py-2">{p.vencimento}</td>
                            <td className="py-2">
                              R$ {Number(p.valorFinal).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </td>
                            <td className="py-2">
                              <StatusBadge status={p.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
    <div className="flex justify-between items-center">
      <span className="text-on-surface-variant text-xs uppercase">{label}</span>
      <span className="text-sm font-semibold">{valor}</span>
    </div>
  );
}
