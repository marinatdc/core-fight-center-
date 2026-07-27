import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento } from "../../components/ui/Estados.jsx";
import { turmasApi } from "../../api/turmas.js";
import { modalidadesApi, professoresApi } from "../../api/catalogos.js";
import { useApi } from "../../hooks/useApi.js";

const VAZIO = {
  nome: "",
  modalidadeId: "",
  professorId: "",
  diaSemana: "seg",
  horaInicio: "",
  horaFim: "",
  sala: "",
  vagas: "",
  nivel: "iniciante",
  ativa: true,
};

// Deve ficar em sincronia com DURACAO_MINIMA_MINUTOS no backend (apps/backend/src/service/Turma.js)
const DURACAO_MINIMA_MINUTOS = 30;

function converterParaMinutos(horaTexto) {
  if (!horaTexto) return null;
  const [horas, minutos] = horaTexto.split(":").map(Number);
  if (Number.isNaN(horas) || Number.isNaN(minutos)) return null;
  return horas * 60 + minutos;
}

function validarHorario(horaInicio, horaFim) {
  const inicio = converterParaMinutos(horaInicio);
  const fim = converterParaMinutos(horaFim);
  if (inicio === null || fim === null) return null;

  const duracao = fim - inicio;

  if (duracao <= 0) {
    return "O horário de término deve ser depois do horário de início. Não é permitido cadastrar horário 00:00 - 00:00 ou com duração zero/negativa.";
  }
  if (duracao < DURACAO_MINIMA_MINUTOS) {
    return `A turma deve ter duração mínima de ${DURACAO_MINIMA_MINUTOS} minutos entre o horário de início e o de término.`;
  }
  return null;
}

const DIAS = [
  { valor: "seg", label: "Segunda" },
  { valor: "ter", label: "Terça" },
  { valor: "qua", label: "Quarta" },
  { valor: "qui", label: "Quinta" },
  { valor: "sex", label: "Sexta" },
  { valor: "sab", label: "Sábado" },
  { valor: "dom", label: "Domingo" },
];

export default function TurmaForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();

  const { dados: modalidades } = useApi(() => modalidadesApi.listar(), []);
  const { dados: professores } = useApi(() => professoresApi.listar(), []);

  const [form, setForm] = useState(VAZIO);
  const [carregando, setCarregando] = useState(editando);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!editando) return;
    turmasApi
      .buscar(id)
      .then((t) => {
        setForm({
          nome: t.nome || "",
          modalidadeId: t.modalidadeId || "",
          professorId: t.professorId || "",
          diaSemana: t.diaSemana || "seg",
          horaInicio: t.horaInicio || "",
          horaFim: t.horaFim || "",
          sala: t.sala || "",
          vagas: t.vagas || "",
          nivel: t.nivel || "iniciante",
          ativa: t.ativa ?? true,
        });
      })
      .catch((e) => setErro(e.response?.data?.erro || "Erro ao carregar turma."))
      .finally(() => setCarregando(false));
  }, [editando, id]);

  function atualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function aoSubmeter(e) {
    e.preventDefault();
    setErro(null);

    const erroHorario = validarHorario(form.horaInicio, form.horaFim);
    if (erroHorario) {
      setErro(erroHorario);
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        ...form,
        modalidadeId: Number(form.modalidadeId),
        professorId: Number(form.professorId),
        vagas: Number(form.vagas),
      };
      if (editando) {
        await turmasApi.atualizar(id, payload);
      } else {
        await turmasApi.criar(payload);
      }
      navigate("/turmas");
    } catch (e) {
      setErro(e.response?.data?.erro || "Erro ao salvar turma. Verifique os campos obrigatórios.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <PageShell>
      <Topbar titulo={editando ? "Editar Turma" : "Nova Turma"} subtitulo="Cadastro de turma" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10">
        {carregando ? (
          <EstadoCarregamento label="Carregando dados da turma..." />
        ) : (
          <form onSubmit={aoSubmeter} className="max-w-3xl mx-auto space-y-8">
            <div>
              <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">
                {editando ? "Editar Turma" : "Nova Turma"}
              </h2>
              <p className="text-secondary text-sm">Os campos marcados com * são obrigatórios.</p>
            </div>

            {erro && (
              <div className="bg-error/10 border border-error/30 text-error text-sm rounded-lg px-4 py-3">
                {erro}
              </div>
            )}

            <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
              <h3 className="font-heading font-bold text-lg uppercase border-b border-outline-variant pb-3">
                Dados da Turma
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Nome *</label>
                  <input required value={form.nome} onChange={(e) => atualizarCampo("nome", e.target.value)} placeholder="Ex: Muay Thai – Iniciantes – Seg/Qua" className={INPUT} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Modalidade *</label>
                  <select required value={form.modalidadeId} onChange={(e) => atualizarCampo("modalidadeId", e.target.value)} className={SELECT}>
                    <option value="">Selecione</option>
                    {(modalidades || []).map((m) => (
                      <option key={m.id} value={m.id}>{m.nome}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Professor *</label>
                  <select required value={form.professorId} onChange={(e) => atualizarCampo("professorId", e.target.value)} className={SELECT}>
                    <option value="">Selecione</option>
                    {(professores || []).map((p) => (
                      <option key={p.id} value={p.id}>{p.nome}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Dia da semana *</label>
                  <select required value={form.diaSemana} onChange={(e) => atualizarCampo("diaSemana", e.target.value)} className={SELECT}>
                    {DIAS.map((d) => (
                      <option key={d.valor} value={d.valor}>{d.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Nível</label>
                  <select value={form.nivel} onChange={(e) => atualizarCampo("nivel", e.target.value)} className={SELECT}>
                    <option value="iniciante">Iniciante</option>
                    <option value="intermediario">Intermediário</option>
                    <option value="avancado">Avançado</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Hora início *</label>
                  <input required type="time" value={form.horaInicio} onChange={(e) => atualizarCampo("horaInicio", e.target.value)} className={INPUT} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Hora fim *</label>
                  <input required type="time" value={form.horaFim} onChange={(e) => atualizarCampo("horaFim", e.target.value)} className={INPUT} />
                  <p className="text-[11px] text-on-surface-variant">
                    A turma deve durar pelo menos {DURACAO_MINIMA_MINUTOS} minutos.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Sala</label>
                  <input value={form.sala} onChange={(e) => atualizarCampo("sala", e.target.value)} placeholder="Ex: Tatame 1" className={INPUT} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">Vagas *</label>
                  <input required type="number" min={1} value={form.vagas} onChange={(e) => atualizarCampo("vagas", e.target.value)} className={INPUT} />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="ativa"
                    checked={form.ativa}
                    onChange={(e) => atualizarCampo("ativa", e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="ativa" className="text-sm">Turma ativa</label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pb-10">
              <button
                type="button"
                onClick={() => navigate("/turmas")}
                className="px-5 py-2.5 cursor-pointer rounded-lg text-sm border border-outline-variant hover:bg-surface-variant transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvando}
                className="bg-primary text-on-primary cursor-pointer px-6 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider hover:brightness-110 transition-all disabled:opacity-60"
              >
                {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar turma"}
              </button>
            </div>
          </form>
        )}
      </div>
    </PageShell>
  );
}

const INPUT =
  "w-full bg-surface-container-lowest border border-outline-variant focus:border-primary focus:ring-0 text-on-surface px-4 py-2.5 rounded-lg outline-none transition-all";

const SELECT =
  "w-full bg-surface-container-lowest border border-outline-variant focus:border-primary focus:ring-0 text-on-surface pl-4 pr-12 py-3 rounded-lg outline-none transition-all cursor-pointer";