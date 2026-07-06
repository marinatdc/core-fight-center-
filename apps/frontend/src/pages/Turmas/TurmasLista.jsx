import { Link } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro, EstadoVazio } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { turmasApi } from "../../api/turmas.js";
import Button from "../../components/button/Button.jsx";

export default function TurmasLista() {
  const { dados: turmas, carregando, erro, recarregar } = useApi(() => turmasApi.listar(), []);

  return (
    <PageShell>
      <Topbar titulo="Turmas" subtitulo="Grade de horários e instrutores" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-6">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <h2 className="font-heading text-3xl font-bold uppercase tracking-tight">Turmas</h2>
            <p className="text-tertiary-container text-sm">Modalidades, horários e professores</p>
          </div>
          <div className="w-55">
            <Button to="/turmas/novo" icon="add">Nova Turma</Button>
          </div>
        </div>

        {erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando turmas..." />
        ) : !turmas || turmas.length === 0 ? (
          <EstadoVazio icone="fitness_center" titulo="Nenhuma turma cadastrada" descricao="Cadastre a primeira turma." />
        ) : (
          <div className="bg-surface border border-inverse-primary rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-on-primary">
                <tr className="border-b border-inverse-primary text-on-surface-variant text-xs uppercase tracking-widest">
                  <th className="py-4 px-6 font-bold">Turma</th>
                  <th className="py-4 px-6 font-bold">Professor</th>
                  <th className="py-4 px-6 font-bold">Dia/Horário</th>
                  <th className="py-4 px-6 font-bold">Vagas</th>
                  <th className="py-4 px-6 font-bold text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {turmas.map((t) => (
                  <tr key={t.id} className="hover:bg-surface-variant/30 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-bold leading-none mb-1">{t.nome}</p>
                      <p className="text-xs text-tertiary-container">{t.modalidade?.nome}</p>
                    </td>
                    <td className="py-4 px-6">{t.professor?.nome || "—"}</td>
                    <td className="py-4 px-6">
                      {t.diaSemana} · {t.horaInicio}–{t.horaFim}
                    </td>
                    <td className="py-4 px-6">{t.vagas}</td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/turmas/${t.id}`}
                        className="bg-surface-variant px-3 py-1.5 rounded text-xs hover:bg-primary hover:text-on-primary transition-all inline-block"
                      >
                        Ver Turma
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageShell>
  );
}