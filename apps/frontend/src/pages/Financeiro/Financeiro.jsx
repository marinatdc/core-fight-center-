import { useState } from "react";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro, EstadoVazio, StatusBadge } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { pagamentosApi } from "../../api/financeiro.js";

const FILTROS = [
  { valor: undefined, label: "Todos" },
  { valor: "pendente", label: "Pendentes" },
  { valor: "pago", label: "Pagos" },
  { valor: "vencido", label: "Vencidos" },
];

export default function Financeiro() {
  const [statusFiltro, setStatusFiltro] = useState(undefined);
  const [confirmando, setConfirmando] = useState(null);

  const {
    dados: resumo,
    carregando: carregandoResumo,
  } = useApi(() => pagamentosApi.resumo(), []);

  const {
    dados: pagamentos,
    carregando,
    erro,
    recarregar,
  } = useApi(() => pagamentosApi.listar(statusFiltro ? { status: statusFiltro } : undefined), [
    statusFiltro,
  ]);

  async function confirmarPagamento(id) {
    setConfirmando(id);
    try {
      await pagamentosApi.confirmar(id, "pix");
      await recarregar();
    } finally {
      setConfirmando(null);
    }
  }

  return (
    <PageShell>
      <Topbar titulo="Financeiro" subtitulo="Controle de mensalidades e cobranças" />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8">
        <div>
          <h2 className="font-heading text-3xl uppercase tracking-tight">Controle Financeiro</h2>
          <p className="text-on-surface-variant text-sm">Acompanhe recebimentos e pendências</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CardResumo
            icone="payments"
            label="Total Recebido"
            valor={
              carregandoResumo
                ? "—"
                : `R$ ${Number(resumo?.totalRecebido || 0).toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}`
            }
            cor="text-primary"
          />
          <CardResumo
            icone="schedule"
            label="Pagamentos Pendentes"
            valor={carregandoResumo ? "—" : resumo?.pendentes ?? 0}
            cor="text-tertiary"
          />
          <CardResumo
            icone="error"
            label="Pagamentos Vencidos"
            valor={carregandoResumo ? "—" : resumo?.vencidos ?? 0}
            cor="text-error"
          />
        </div>

        <div className="flex gap-2">
          {FILTROS.map((f) => (
            <button
              key={f.label}
              onClick={() => setStatusFiltro(f.valor)}
              className={`px-4 py-2 rounded-full text-sm border transition-all ${
                statusFiltro === f.valor
                  ? "bg-error text-on-error border-error"
                  : "bg-surface-container text-on-surface-variant border-outline-variant hover:border-on-surface"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando pagamentos..." />
        ) : !pagamentos || pagamentos.length === 0 ? (
          <EstadoVazio
            icone="payments"
            titulo="Nenhum pagamento encontrado"
            descricao="Cadastre um plano e associe alunos para começar a gerar cobranças."
          />
        ) : (
          <div className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant text-on-surface-variant text-xs uppercase tracking-widest">
                  <th className="py-4 px-6 font-normal">Aluno</th>
                  <th className="py-4 px-6 font-normal">Plano</th>
                  <th className="py-4 px-6 font-normal">Referência</th>
                  <th className="py-4 px-6 font-normal">Vencimento</th>
                  <th className="py-4 px-6 font-normal">Valor</th>
                  <th className="py-4 px-6 font-normal">Status</th>
                  <th className="py-4 px-6 font-normal text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {pagamentos.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-variant/30 transition-colors">
                    <td className="py-4 px-6">{p.aluno?.nome || "—"}</td>
                    <td className="py-4 px-6">{p.plano?.nome || "—"}</td>
                    <td className="py-4 px-6">{p.referencia || "—"}</td>
                    <td className="py-4 px-6">{p.vencimento}</td>
                    <td className="py-4 px-6">
                      R$ {Number(p.valorFinal).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      {p.status !== "pago" ? (
                        <button
                          onClick={() => confirmarPagamento(p.id)}
                          disabled={confirmando === p.id}
                          className="bg-surface-variant px-3 py-1.5 rounded text-xs hover:bg-primary hover:text-on-primary transition-all disabled:opacity-60"
                        >
                          {confirmando === p.id ? "Confirmando..." : "Marcar como pago"}
                        </button>
                      ) : (
                        <span className="text-xs text-on-surface-variant">
                          Pago em {p.dataPagamento}
                        </span>
                      )}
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

function CardResumo({ icone, label, valor, cor }) {
  return (
    <div className="bg-surface-container border border-outline-variant p-5 rounded-xl">
      <div className="w-10 h-10 rounded-lg bg-surface-variant flex items-center justify-center mb-4">
        <span className={`material-symbols-outlined ${cor}`}>{icone}</span>
      </div>
      <p className="text-on-surface-variant text-xs uppercase tracking-widest">{label}</p>
      <h3 className="font-heading text-2xl leading-tight mt-1">{valor}</h3>
    </div>
  );
}
