import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageShell from "../../components/layout/PageShell.jsx";
import Topbar from "../../components/layout/Topbar.jsx";
import { EstadoCarregamento, EstadoErro, EstadoVazio } from "../../components/ui/Estados.jsx";
import { useApi } from "../../hooks/useApi.js";
import { professoresApi } from "../../api/catalogos.js";
import Button from "../../components/button/Button.jsx";

export default function ProfessoresLista() {
    const [busca, setBusca] = useState("");
    const { dados: professores, carregando, erro, recarregar } = useApi(() => professoresApi.listar(), []);

    const filtrados = useMemo(() => {
        if (!professores) return [];
        if (!busca) return professores;
        const termo = busca.toLowerCase();
        return professores.filter((p) => p.nome?.toLowerCase().includes(termo));
    }, [professores, busca]);

    return (
        <PageShell>
            <Topbar busca={busca} onBuscaChange={setBusca} placeholderBusca="Buscar professor por nome..." />

            <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-6">
                <div className="flex flex-wrap justify-between items-end gap-4">
                    <div>
                        <h2 className="font-heading text-3xl font-bold uppercase tracking-tight">Professores</h2>
                        <p className="text-tertiary-container text-sm">Equipe de instrutores e modalidades lecionadas</p>
                    </div>
                    <div className="w-55">
                        <Button to="/professores/novo" icon="add">Novo Professor</Button>
                    </div>
                </div>

                {erro ? (
                    <EstadoErro mensagem={erro} onTentarNovamente={recarregar} />
                ) : carregando ? (
                    <EstadoCarregamento label="Carregando professores..." />
                ) : filtrados.length === 0 ? (
                    <EstadoVazio icone="sports_kabaddi" titulo="Nenhum professor encontrado" descricao="Cadastre o primeiro instrutor." />
                ) : (
                    <div className="bg-surface border border-inverse-primary rounded-xl overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-on-primary">
                                <tr className="border-b border-inverse-primary text-on-surface-variant text-xs uppercase tracking-widest">
                                    <th className="py-4 px-6 font-bold">Professor</th>
                                    <th className="py-4 px-6 font-bold">Modalidades</th>
                                    <th className="py-4 px-6 font-bold">Status</th>
                                    <th className="py-4 px-6 font-bold">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-outline-variant/30">
                                {filtrados.map((prof) => (
                                    <tr key={prof.id} className="hover:bg-surface-variant/30 transition-colors">
                                        <td className="py-4 px-6">
                                            <p className="font-bold leading-none mb-1">{prof.nome}</p>
                                            <p className="text-xs text-tertiary-container">{prof.email}</p>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex flex-wrap gap-1">
                                                {(prof.modalidades || []).map((m) => (
                                                    <span key={m.id} className="text-[11px] px-2 py-0.5 rounded-full border border-outline-variant text-on-surface-variant">
                                                        {m.nome}
                                                    </span>
                                                ))}
                                                {(!prof.modalidades || prof.modalidades.length === 0) && (
                                                    <span className="text-xs text-on-surface-variant">—</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`text-xs font-bold uppercase ${prof.ativo ? "text-primary" : "text-on-surface-variant"}`}>
                                                {prof.ativo ? "Ativo" : "Inativo"}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <Link
                                                to={`/professores/${prof.id}`}
                                                className="bg-surface-variant px-3 py-1.5 rounded text-xs hover:bg-primary hover:text-on-primary transition-all inline-block"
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