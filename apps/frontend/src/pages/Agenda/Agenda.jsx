import { useMemo, useState } from "react";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { turmasApi } from "../../api/turmas.js";
import { modalidadesApi } from "../../api/catalogos.js";

const DIAS = [
  { chave: "seg", label: "SEGUNDA" },
  { chave: "ter", label: "TERÇA" },
  { chave: "qua", label: "QUARTA" },
  { chave: "qui", label: "QUINTA" },
  { chave: "sex", label: "SEXTA" },
  { chave: "sab", label: "SÁBADO" },
  { chave: "dom", label: "DOMINGO" },
];

export default function Agenda() {
  const [modalidadeFiltro, setModalidadeFiltro] = useState(null);

  const { dados: turmas, carregando, erro, recarregar } = useApi(() => turmasApi.listar(), []);
  const { dados: modalidades } = useApi(() => modalidadesApi.listar(), []);

  const turmasFiltradas = useMemo(() => {
    if (!turmas) return [];
    if (!modalidadeFiltro) return turmas;
    return turmas.filter((t) => t.modalidadeId === modalidadeFiltro);
  }, [turmas, modalidadeFiltro]);

  const turmasPorDia = useMemo(() => {
    const mapa = {};
    DIAS.forEach((d) => (mapa[d.chave] = []));
    turmasFiltradas.forEach((t) => {
      if (mapa[t.diaSemana]) mapa[t.diaSemana].push(t);
    });
    Object.values(mapa).forEach((lista) => lista.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)));
    return mapa;
  }, [turmasFiltradas]);

  return (
    <PageShell>
      <Topbar titulo="Agenda" subtitulo="Grade semanal de turmas" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-6 octagon-bg">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <h2 className="font-heading text-3xl font-bold uppercase tracking-tight">HORÁRIOS</h2>
            <p className="text-tertiary-container text-sm">
              Turmas e horários de aula, filtradas por modalidade.
            </p>
          </div>
        </div>

        {/* Filtros por modalidade */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setModalidadeFiltro(null)}
            className={`px-5 py-2 rounded-full text-sm font-bold border transition-all cursor-pointer ${
              !modalidadeFiltro
                ? "bg-primary text-on-primary border-primary shadow-lg shadow-primary/20"
                : "bg-surface-container text-on-surface-variant border-outline-variant hover:border-on-surface"
            }`}
          >
            Todas as modalidades
          </button>
          {(modalidades || []).map((m) => (
            <button
              key={m.id}
              onClick={() => setModalidadeFiltro(m.id)}
              className={`px-5 py-2 rounded-full text-sm border transition-all cursor-pointer ${
                modalidadeFiltro === m.id
                  ? "bg-primary text-on-primary border-primary shadow-lg shadow-primary/20"
                  : "bg-surface-container text-on-surface-variant border-outline-variant hover:border-on-surface"
              }`}
            >
              {m.nome}
            </button>
          ))}
        </div>

        {erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando agenda..." />
        ) : (
          <div className="bg-surface-container border border-outline-variant rounded-lg overflow-x-auto">
            <div className="grid grid-cols-7 min-w-[980px]">
              {DIAS.map((dia) => (
                <div
                  key={dia.chave}
                  className="border-r border-outline-variant last:border-r-0 flex flex-col"
                >
                  <div className="p-3 text-center border-b border-outline-variant bg-on-primary">
                    <p className="text-xs font-bold text-on-surface-variant">{dia.label}</p>
                  </div>
                  <div className="p-2 space-y-2 min-h-[320px]">
                    {turmasPorDia[dia.chave].length === 0 && (
                      <p className="text-center text-[11px] text-on-surface-variant/50 pt-6">
                        Sem turmas
                      </p>
                    )}
                    {turmasPorDia[dia.chave].map((turma) => (
                      <div
                        key={turma.id}
                        className="rounded-lg p-3 border-l-4 bg-surface-container-low"
                        style={{ borderColor: turma.modalidade?.cor || "#999" }}
                      >
                        <p className="text-xs font-bold leading-tight">{turma.nome}</p>
                        <p className="text-[11px] text-on-surface-variant mt-1">
                          {turma.horaInicio} – {turma.horaFim}
                        </p>
                        <p className="text-[11px] text-on-surface-variant">{turma.professor?.nome}</p>
                        <p className="text-[10px] text-on-surface-variant mt-1">
                          {turma.alunos?.length ?? 0}/{turma.vagas} vagas
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
