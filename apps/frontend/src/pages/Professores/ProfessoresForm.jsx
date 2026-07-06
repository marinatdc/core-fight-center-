import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento } from "../../components/ui/Estados.jsx";
import { professoresApi } from "../../api/catalogos.js";
import { modalidadesApi } from "../../api/catalogos.js";
import { useApi } from "../../hooks/useApi.js";

const VAZIO = {
  nome: "",
  cpf: "",
  email: "",
  celular: "",
  ativo: true,
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  uf: "",
};

export default function ProfessorForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();

  const { dados: modalidadesDisponiveis } = useApi(() => modalidadesApi.listar(), []);

  const [form, setForm] = useState(VAZIO);
  const [modalidadesSelecionadas, setModalidadesSelecionadas] = useState([]);
  const [carregandoProfessor, setCarregandoProfessor] = useState(editando);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!editando) return;

    professoresApi
      .buscar(id)
      .then((prof) => {
        setForm({
          nome: prof.nome || "",
          cpf: prof.cpf || "",
          email: prof.email || "",
          celular: prof.celular || "",
          ativo: prof.ativo ?? true,
          cep: prof.cep || "",
          logradouro: prof.logradouro || "",
          numero: prof.numero || "",
          complemento: prof.complemento || "",
          bairro: prof.bairro || "",
          cidade: prof.cidade || "",
          uf: prof.uf || "",
        });

        setModalidadesSelecionadas((prof.modalidades || []).map((m) => m.id));
      })
      .catch((e) =>
        setErro(e.response?.data?.erro || "Erro ao carregar professor.")
      )
      .finally(() => setCarregandoProfessor(false));
  }, [editando, id]);

  function atualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function alternarModalidade(modalidadeId) {
    setModalidadesSelecionadas((sel) =>
      sel.includes(modalidadeId)
        ? sel.filter((m) => m !== modalidadeId)
        : [...sel, modalidadeId]
    );
  }

  async function aoSubmeter(e) {
    e.preventDefault();
    setErro(null);
    setSalvando(true);

    try {
      const payload = {
        ...form,
        modalidades: modalidadesSelecionadas,
      };

      if (editando) {
        await professoresApi.atualizar(id, payload);
      } else {
        await professoresApi.criar(payload);
      }

      navigate("/professores");
    } catch (e) {
      setErro(
        e.response?.data?.erro ||
          "Erro ao salvar professor. Verifique os campos obrigatórios."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <PageShell>
      <Topbar
        titulo={editando ? "Editar Professor" : "Novo Professor"}
        subtitulo="Cadastro de instrutor"
      />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10">
        {carregandoProfessor ? (
          <EstadoCarregamento label="Carregando dados do professor..." />
        ) : (
          <form onSubmit={aoSubmeter} className="max-w-3xl mx-auto space-y-8">
            <div>
              <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">
                {editando ? "Editar Professor" : "Novo Professor"}
              </h2>

              <p className="text-secondary text-sm">
                Os campos marcados com * são obrigatórios.
              </p>
            </div>

            {erro && (
              <div className="bg-error/10 border border-error/30 text-error text-sm rounded-lg px-4 py-3">
                {erro}
              </div>
            )}

            <Secao titulo="Dados Pessoais">
              <Campo label="Nome completo *" className="md:col-span-2">
                <input
                  required
                  value={form.nome}
                  onChange={(e) => atualizarCampo("nome", e.target.value)}
                  className={INPUT}
                />
              </Campo>

              <Campo label="CPF *">
                <input
                  required
                  value={form.cpf}
                  onChange={(e) =>
                    atualizarCampo("cpf", formatarCPF(e.target.value))
                  }
                  placeholder="000.000.000-00"
                  className={INPUT}
                />
              </Campo>

              <Campo label="Celular *">
                <input
                  required
                  value={form.celular}
                  onChange={(e) =>
                    atualizarCampo("celular", formatarCelular(e.target.value))
                  }
                  placeholder="(00) 90000-0000"
                  className={INPUT}
                />
              </Campo>

              <Campo label="E-mail *" className="md:col-span-2">
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => atualizarCampo("email", e.target.value)}
                  className={INPUT}
                  placeholder="nome@gmail.com"
                />
              </Campo>
            </Secao>

                        <Secao titulo="Endereço">
              <Campo label="CEP">
                <input
                  value={form.cep}
                  onChange={(e) =>
                    atualizarCampo("cep", formatarCEP(e.target.value))
                  }
                  placeholder="00000-000"
                  className={INPUT}
                />
              </Campo>

              <Campo label="Logradouro">
                <input
                  value={form.logradouro}
                  onChange={(e) =>
                    atualizarCampo("logradouro", e.target.value)
                  }
                  placeholder="Rua / Avenida"
                  className={INPUT}
                />
              </Campo>

              <Campo label="Número">
                <input
                  value={form.numero}
                  onChange={(e) => atualizarCampo("numero", e.target.value)}
                  className={INPUT}
                />
              </Campo>

              <Campo label="Complemento">
                <input
                  value={form.complemento}
                  onChange={(e) =>
                    atualizarCampo("complemento", e.target.value)
                  }
                  placeholder="Apto, bloco, etc."
                  className={INPUT}
                />
              </Campo>

              <Campo label="Bairro">
                <input
                  value={form.bairro}
                  onChange={(e) => atualizarCampo("bairro", e.target.value)}
                  className={INPUT}
                />
              </Campo>

              <Campo label="Cidade">
                <input
                  value={form.cidade}
                  onChange={(e) => atualizarCampo("cidade", e.target.value)}
                  className={INPUT}
                />
              </Campo>

              <Campo label="UF">
                <input
                  value={form.uf}
                  maxLength={2}
                  onChange={(e) =>
                    atualizarCampo("uf", e.target.value.toUpperCase())
                  }
                  placeholder="RS"
                  className={INPUT}
                />
              </Campo>
            </Secao>

            <Secao titulo="Modalidades">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">
                  Modalidades que leciona
                </label>

                <div className="flex flex-wrap gap-3">
                  {(modalidadesDisponiveis || []).map((m) => {
                    const selecionada = modalidadesSelecionadas.includes(m.id);

                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => alternarModalidade(m.id)}
                        className={`px-4 py-2 rounded-full text-sm border transition-all cursor-pointer ${
                          selecionada
                            ? "bg-primary text-on-primary border-primary"
                            : "bg-surface-container text-on-surface-variant border-outline-variant hover:border-on-surface"
                        }`}
                      >
                        {m.nome}
                      </button>
                    );
                  })}

                  {(!modalidadesDisponiveis ||
                    modalidadesDisponiveis.length === 0) && (
                    <p className="text-xs text-on-surface-variant">
                      Nenhuma modalidade cadastrada ainda.
                    </p>
                  )}
                </div>
              </div>

              <Campo label="Status">
                <div className="flex items-center gap-2 h-[46px]">
                  <input
                    type="checkbox"
                    id="ativo"
                    checked={form.ativo}
                    onChange={(e) =>
                      atualizarCampo("ativo", e.target.checked)
                    }
                    className="w-4 h-4"
                  />

                  <label htmlFor="ativo" className="text-sm">
                    Professor ativo
                  </label>
                </div>
              </Campo>
            </Secao>

            <div className="flex justify-end gap-3 pb-10">
              <button
                type="button"
                onClick={() => navigate("/professores")}
                className="px-5 py-2.5 cursor-pointer rounded-lg text-sm border border-outline-variant hover:bg-surface-variant transition-all"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={salvando}
                className="bg-primary text-on-primary cursor-pointer px-6 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider hover:brightness-110 transition-all disabled:opacity-60"
              >
                {salvando
                  ? "Salvando..."
                  : editando
                    ? "Salvar alterações"
                    : "Cadastrar professor"}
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

function Secao({ titulo, children }) {
  return (
    <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
      <h3 className="font-heading font-bold text-lg uppercase border-b border-outline-variant pb-3">
        {titulo}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  );
}

function Campo({ label, children, className = "" }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">
        {label}
      </label>

      {children}
    </div>
  );
}

function formatarCPF(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  return numeros
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatarCelular(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  return numeros
    .replace(/^(\d{2})(\d)/g, "($1) $2")
    .replace(/(\d{4,5})(\d{4})$/, "$1-$2");
}

function formatarCEP(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 8);

  return numeros.replace(/^(\d{5})(\d)/, "$1-$2");
}
