import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento } from "../../components/ui/Estados.jsx";
import { alunosApi } from "../../api/alunos.js";
import { modalidadesApi, planosApi } from "../../api/catalogos.js";
import { useApi } from "../../hooks/useApi.js";

const VAZIO = {
  nome: "",
  cpf: "",
  dataNascimento: "",
  sexo: "",
  email: "",
  celular: "",
  status: "ativo",
  planoId: "",
  diaVencimento: "",
  comoConheceu: "",
  observacoesInternas: "",
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  uf: "",
};

export default function AlunoForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();

  const { dados: planos } = useApi(() => planosApi.listar(), []);
  const { dados: modalidadesDisponiveis } = useApi(() => modalidadesApi.listar(), []);

  const [form, setForm] = useState(VAZIO);
  const [modalidadesSelecionadas, setModalidadesSelecionadas] = useState([]);
  const [carregandoAluno, setCarregandoAluno] = useState(editando);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!editando) return;
    alunosApi
      .buscar(id)
      .then((aluno) => {
        setForm({
          nome: aluno.nome || "",
          cpf: aluno.cpf || "",
          dataNascimento: aluno.dataNascimento || "",
          sexo: aluno.sexo || "",
          email: aluno.email || "",
          celular: aluno.celular || "",
          status: aluno.status || "ativo",
          planoId: aluno.planoId || "",
          diaVencimento: aluno.diaVencimento || "",
          comoConheceu: aluno.comoConheceu || "",
          observacoesInternas: aluno.observacoesInternas || "",
          cep: aluno.cep || "",
          logradouro: aluno.logradouro || "",
          numero: aluno.numero || "",
          complemento: aluno.complemento || "",
          bairro: aluno.bairro || "",
          cidade: aluno.cidade || "",
          uf: aluno.uf || "",
        });
        setModalidadesSelecionadas((aluno.modalidades || []).map((m) => m.id));
      })
      .catch((e) => setErro(e.response?.data?.erro || "Erro ao carregar aluno."))
      .finally(() => setCarregandoAluno(false));
  }, [editando, id]);

  function atualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function alternarModalidade(modalidadeId) {
    setModalidadesSelecionadas((sel) =>
      sel.includes(modalidadeId) ? sel.filter((m) => m !== modalidadeId) : [...sel, modalidadeId]
    );
  }

  async function aoSubmeter(e) {
    e.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      const payload = {
        ...form,
        planoId: form.planoId ? Number(form.planoId) : null,
        diaVencimento: form.diaVencimento ? Number(form.diaVencimento) : null,
        comoConheceu: form.comoConheceu || null,
        modalidades: modalidadesSelecionadas,
      };
      if (editando) {
        await alunosApi.atualizar(id, payload);
      } else {
        await alunosApi.criar(payload);
      }
      navigate("/alunos");
    } catch (e) {
      setErro(e.response?.data?.erro || "Erro ao salvar aluno. Verifique os campos obrigatórios.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <PageShell>
      <Topbar titulo={editando ? "Editar Aluno" : "Nova Matrícula"} subtitulo="Cadastro de aluno" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10">
        {carregandoAluno ? (
          <EstadoCarregamento label="Carregando dados do aluno..." />
        ) : (
          <form onSubmit={aoSubmeter} className="max-w-3xl mx-auto space-y-8">
            <div>
              <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">
                {editando ? "Editar Aluno" : "Nova Matrícula"}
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
              <Campo label="Data de nascimento *">
                <input
                  required
                  type="date"
                  value={form.dataNascimento}
                  onChange={(e) => atualizarCampo("dataNascimento", e.target.value)}
                  className={INPUT}
                />
              </Campo>
              <Campo label="Sexo">
                <select
                  value={form.sexo}
                  onChange={(e) => atualizarCampo("sexo", e.target.value)}
                  className={SELECT}
                >
                  <option value="">Selecione</option>
                  <option value="M">Masculino</option>
                  <option value="F">Feminino</option>
                  <option value="O">Outro</option>
                </select>
              </Campo>
              <Campo label="Status">
                <select
                  value={form.status}
                  onChange={(e) => atualizarCampo("status", e.target.value)}
                  className={SELECT}
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option>
                  <option value="inadimplente">Inadimplente</option>
                </select>
              </Campo>
            </Secao>

            <Secao titulo="Contato">
              <Campo label="E-mail *">
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => atualizarCampo("email", e.target.value)}
                  className={INPUT}
                  placeholder="nome@gmail.com"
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
            </Secao>

            <Secao titulo="Plano e Modalidades">
              <Campo label="Plano">
                <select
                  value={form.planoId}
                  onChange={(e) => atualizarCampo("planoId", e.target.value)}
                  className={SELECT}
                >
                  <option value="">Selecione um plano</option>
                  {(planos || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} — R$ {Number(p.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </option>
                  ))}
                </select>
              </Campo>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] text-on-surface-variant uppercase tracking-wider ">
                  Modalidades praticadas
                </label>
                <div className="flex flex-wrap gap-3">
                  {(modalidadesDisponiveis || []).map((m) => {
                    const selecionada = modalidadesSelecionadas.includes(m.id);
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => alternarModalidade(m.id)}
                        className={`px-4 py-2 rounded-full text-sm border transition-all cursor-pointer ${selecionada
                          ? "bg-primary text-on-primary border-primary"
                          : "bg-surface-container text-on-surface-variant border-outline-variant hover:border-on-surface"
                          }`}
                      >
                        {m.nome}
                      </button>
                    );
                  })}
                  {(!modalidadesDisponiveis || modalidadesDisponiveis.length === 0) && (
                    <p className="text-xs text-on-surface-variant">
                      Nenhuma modalidade cadastrada ainda.
                    </p>
                  )}
                </div>
              </div>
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
                  onChange={(e) => atualizarCampo("logradouro", e.target.value)}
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
                  onChange={(e) => atualizarCampo("complemento", e.target.value)}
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
                  onChange={(e) => atualizarCampo("uf", e.target.value.toUpperCase())}
                  placeholder="RS"
                  className={INPUT}
                />
              </Campo>
            </Secao>

            <Secao titulo="Observações internas">
              <Campo label="Como conheceu">
                <select
                  value={form.comoConheceu}
                  onChange={(e) => atualizarCampo("comoConheceu", e.target.value)}
                  className={SELECT}
                >
                  <option value="">Selecione</option>
                  <option value="instagram">Instagram</option>
                  <option value="indicacao">Indicação</option>
                  <option value="google">Google</option>
                  <option value="outro">Outro</option>
                </select>
              </Campo>
              <Campo label="Notas da equipe" className="md:col-span-2">
                <textarea
                  rows={3}
                  value={form.observacoesInternas}
                  onChange={(e) => atualizarCampo("observacoesInternas", e.target.value)}
                  className={INPUT}
                />
              </Campo>
            </Secao>

            <div className="flex justify-end gap-3 pb-10">
              <button
                type="button"
                onClick={() => navigate("/alunos")}
                className="px-5 py-2.5 cursor-pointer rounded-lg text-sm border border-outline-variant hover:bg-surface-variant transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvando}
                className="bg-primary text-on-primary cursor-pointer px-6 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider hover:brightness-110 transition-all disabled:opacity-60"
              >
                {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar aluno"}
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
      <h3 className="font-heading font-bold text-lg uppercase border-b border-outline-variant pb-3">{titulo}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Campo({ label, children, className = "" }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="text-[11px] text-on-surface-variant uppercase tracking-wider">{label}</label>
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