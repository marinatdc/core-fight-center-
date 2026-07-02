import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro, EstadoVazio, StatusBadge } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { alunosApi } from "../../api/alunos.js";

export default function AlunosLista() {
  const [busca, setBusca] = useState("");
  const { dados: alunos, carregando, erro, recarregar } = useApi(() => alunosApi.listar(), []);

  const filtrados = useMemo(() => {
    if (!alunos) return [];
    if (!busca) return alunos;
    const termo = busca.toLowerCase();
    return alunos.filter(
      (a) => a.nome?.toLowerCase().includes(termo) || a.email?.toLowerCase().includes(termo)
    );
  }, [alunos, busca]);

  return (
    <PageShell>
      <Topbar busca={busca} onBuscaChange={setBusca} placeholderBusca="Buscar aluno por nome ou e-mail..." />

      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-6">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <h2 className="font-heading text-3xl uppercase tracking-tight">Alunos</h2>
            <p className="text-on-surface-variant text-sm">Gestão de matrículas, planos e modalidades</p>
          </div>
          <Link
            to="/alunos/novo"
            className="bg-error text-on-error px-5 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider flex items-center gap-2 hover:brightness-110 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Nova Matrícula
          </Link>
        </div>

        {erro ? (
          <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <EstadoCarregamento label="Carregando alunos..." />
        ) : filtrados.length === 0 ? (
          <EstadoVazio
            icone="groups"
            titulo="Nenhum aluno encontrado"
            descricao="Cadastre a primeira matrícula ou ajuste o termo de busca."
          />
        ) : (
          <div className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant text-on-surface-variant text-xs uppercase tracking-widest">
                  <th className="py-4 px-6 font-normal">Aluno</th>
                  <th className="py-4 px-6 font-normal">Plano</th>
                  <th className="py-4 px-6 font-normal">Modalidades</th>
                  <th className="py-4 px-6 font-normal">Status</th>
                  <th className="py-4 px-6 font-normal text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {filtrados.map((aluno) => (
                  <tr key={aluno.id} className="hover:bg-surface-variant/30 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-surface-variant flex items-center justify-center font-heading uppercase text-primary">
                          {aluno.nome?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold leading-none">{aluno.nome}</p>
                          <p className="text-xs text-on-surface-variant">{aluno.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">{aluno.plano?.nome || "—"}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1">
                        {(aluno.modalidades || []).slice(0, 3).map((m) => (
                          <span
                            key={m.id}
                            className="text-[11px] px-2 py-0.5 rounded-full border border-outline-variant text-on-surface-variant"
                          >
                            {m.nome}
                          </span>
                        ))}
                        {(!aluno.modalidades || aluno.modalidades.length === 0) && (
                          <span className="text-xs text-on-surface-variant">—</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={aluno.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/alunos/${aluno.id}`}
                        className="bg-surface-variant px-3 py-1.5 rounded text-xs hover:bg-error hover:text-on-error transition-all inline-block"
                      >
                        Ver perfil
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
