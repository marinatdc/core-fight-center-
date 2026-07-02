export default function Topbar({ titulo, subtitulo, busca, onBuscaChange, placeholderBusca }) {
  return (
    <header className="h-16 sticky top-0 bg-surface border-b border-outline-variant flex items-center justify-between px-6 z-30">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        {busca !== undefined ? (
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
              search
            </span>
            <input
              value={busca}
              onChange={(e) => onBuscaChange?.(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant rounded-full pl-10 pr-4 py-1.5 text-sm focus:ring-1 focus:ring-error focus:border-error outline-none transition-all"
              placeholder={placeholderBusca || "Buscar..."}
              type="text"
            />
          </div>
        ) : (
          <div>
            {titulo && <h2 className="text-sm font-semibold text-on-surface">{titulo}</h2>}
            {subtitulo && <p className="text-xs text-on-surface-variant">{subtitulo}</p>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <button className="text-on-surface-variant hover:text-primary transition-colors relative">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full" />
        </button>
        <button className="text-on-surface-variant hover:text-primary transition-colors">
          <span className="material-symbols-outlined">settings</span>
        </button>
      </div>
    </header>
  );
}
