import { Link, useNavigate, useParams } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { professoresApi } from "../../api/catalogos.js";

export default function ProfessorDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dados: professor, carregando, erro, recarregar } = useApi(() => professoresApi.buscar(id), [id]);

  async function aoRemover() {
    if (!window.confirm(`Remover ${professor.nome} do sistema? Esta ação não pode ser desfeita.`)) return;
    await professoresApi.remover(id);
    navigate("/professores");
  }

  return (
    <PageShell>
      <Topbar titulo="Perfil do Professor" subtitulo="Detalhes, turmas e especialidades" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8">
        {erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando perfil..." />
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Resumo / Perfil */}
              <div className="bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col items-center text-center space-y-4">
                <div className="w-32 h-32 rounded-full bg-surface-variant flex items-center justify-center font-heading text-5xl text-primary uppercase">
                  {professor.nome?.[0]}
                </div>
                <div className="space-y-3">
                  <h2 className="font-heading text-2xl uppercase font-bold">{professor.nome}</h2>
                  <p className="text-on-secondary-container text-sm">{professor.email}</p>
                  <p className="text-on-secondary-container text-sm">{professor.celular}</p>
                </div>
                
                <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${professor.ativo ? "bg-primary/20 text-primary" : "bg-on-surface-variant/20 text-on-surface-variant"}`}>
                  {professor.ativo ? "Ativo" : "Inativo"}
                </span>

                <div className="flex gap-3 w-full pt-4">
                  <Link
                    to={`/professores/${id}/editar`}
                    className="flex-1 bg-primary py-3 rounded-lg text-sm font-bold uppercase tracking-wider text-on-primary text-center hover:brightness-110 transition-all"
                  >
                    Editar Perfil
                  </Link>
                  <button
                    onClick={aoRemover}
                    className="w-12 h-12 border bg-error-container/25 border-on-error text-error-container rounded-lg flex items-center cursor-pointer justify-center hover:bg-error/30 hover:text-error hover:border-error transition-all"
                    title="Remover professor"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2 flex flex-col gap-6">
                {/* Informações Gerais */}
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold uppercase border-b border-outline-variant pb-3">
                    Informações Gerais
                  </h3>
                  <LinhaInfo label="CPF" valor={professor.cpf ? formatarCPF(professor.cpf) : "—"} />
                </div>

                {/* Endereço */}
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold uppercase border-b border-outline-variant pb-3">
                    Endereço
                  </h3>
                  {professor.logradouro ? (
                    <>
                      <LinhaInfo
                        label="Endereço"
                        valor={`${professor.logradouro}, ${professor.numero || "s/n"}${professor.complemento ? " - " + professor.complemento : ""}`}
                      />
                      <LinhaInfo label="Bairro" valor={professor.bairro || "—"} />
                      <LinhaInfo label="Cidade/UF" valor={`${professor.cidade || "—"} / ${professor.uf || "—"}`} />
                      <LinhaInfo label="CEP" valor={professor.cep ? formatarCEP(professor.cep) : "—"} />
                    </>
                  ) : (
                    <p className="text-sm text-on-surface-variant">Nenhum endereço cadastrado.</p>
                  )}
                </div>

                {/* Modalidades / Especialidades */}
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold uppercase border-b border-outline-variant pb-3">
                    Modalidades
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(professor.modalidades || []).map((m) => (
                      <span
                        key={m.id}
                        className="text-xs px-3 py-1 rounded-full border border-outline-variant"
                        style={{ borderColor: m.cor, color: m.cor }}
                      >
                        {m.nome}
                      </span>
                    ))}
                    {(!professor.modalidades || professor.modalidades.length === 0) && (
                      <p className="text-sm text-on-surface-variant">Nenhuma modalidade vinculada.</p>
                    )}
                  </div>
                </div>

                {/* Turmas Ministradas */}
                <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold uppercase border-b border-outline-variant pb-3 pt-2">
                    Turmas Sob Responsabilidade
                  </h3>
                  <div className="space-y-2">
                    {(professor.turmas || []).map((t) => (
                      <div key={t.id} className="text-sm flex justify-between">
                        <span>{t.nome}</span>
                        <span className="text-on-surface-variant">
                          {Array.isArray(t.diaSemana) ? t.diaSemana.join(", ") : t.diaSemana} · {t.horaInicio}
                        </span>
                      </div>
                    ))}
                    {(!professor.turmas || professor.turmas.length === 0) && (
                      <p className="text-sm text-on-surface-variant">Sem turmas vinculadas.</p>
                    )}
                  </div>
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

function formatarCEP(valor) {
  if (!valor) return "";
  const numeros = valor.replace(/\D/g, "").slice(0, 8);
  return numeros.replace(/^(\d{5})(\d)/, "$1-$2");
}

function formatarCPF(valor) {
  if (!valor) return "";
  const numeros = valor.replace(/\D/g, "").slice(0, 11);
  return numeros
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}