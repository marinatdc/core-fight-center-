export function StatusBadge({ status }) {
  const estilos = {
    ativo: "bg-primary-container/20 text-primary border-primary/30",
    pago: "bg-primary-container/20 text-primary border-primary/30",
    inativo: "bg-surface-variant text-on-surface-variant border-outline-variant",
    inadimplente: "bg-error/10 text-error border-error/30",
    pendente: "bg-tertiary-container/30 text-tertiary border-tertiary/30",
    vencido: "bg-error/10 text-error border-error/30",
    cancelado: "bg-surface-variant text-on-surface-variant border-outline-variant",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
        estilos[status] || "bg-surface-variant text-on-surface-variant border-outline-variant"
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function EstadoCarregamento({ label = "Carregando dados..." }) {
  return (
    <div className="flex-1 flex items-center justify-center py-24 text-on-surface-variant">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined animate-spin">progress_activity</span>
        <span className="text-sm uppercase tracking-widest">{label}</span>
      </div>
    </div>
  );
}

export function EstadoErro({ mensagem, onTentarNovamente }) {
  return (
    <div className="flex-1 flex items-center justify-center py-24">
      <div className="max-w-md text-center bg-error/10 border border-error/30 rounded-xl p-8 space-y-4">
        <span className="material-symbols-outlined text-error text-4xl">error</span>
        <p className="text-on-surface-variant text-sm">{mensagem}</p>
        {onTentarNovamente && (
          <button
            onClick={onTentarNovamente}
            className="bg-error text-on-error px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
          >
            Tentar novamente
          </button>
        )}
      </div>
    </div>
  );
}

export function EstadoVazio({ icone = "inbox", titulo, descricao }) {
  return (
    <div className="flex-1 flex items-center justify-center py-24">
      <div className="text-center space-y-1">
        <span className="material-symbols-outlined text-4xl opacity-50 text-tertiary-container">
          {icone}
        </span>
        <p className="font-heading font-bold text-lg ">{titulo}</p>
        {descricao && <p className="text-sm text-tertiary-container max-w-sm">{descricao}</p>}
      </div>
    </div>
  );
}
