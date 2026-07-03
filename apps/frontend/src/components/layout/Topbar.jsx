export default function Topbar({ titulo, subtitulo, busca, onBuscaChange, placeholderBusca }) {
  return (
    <header className="h-22 sticky top-0 bg-surface border-b border-on-tertiary-fixed-variant flex items-center justify-between px-8 z-30">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        {busca !== undefined ? (
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary-fixed-dim">
              search
            </span>
            <input
              value={busca}
              onChange={(e) => onBuscaChange?.(e.target.value)}
              className="w-full bg-surface-container-lowest border border-on-tertiary-fixed-variant rounded-full pl-10 pr-4 py-1.5 text-sm focus:ring-1 focus:ring-error focus:border-primary-fixed outline-none transition-all"
              placeholder={placeholderBusca || "Buscar..."}
              type="text"
            />
          </div>
        ) : (
          <div>
            {titulo && <h2 className="text-lg font-bold text-on-surface">{titulo}</h2>}
            {subtitulo && <p className="text-sm text-on-secondary-container">{subtitulo}</p>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <button className="flex items-center text-on-surface-variant hover:text-primary transition-colors">
          <span className="material-symbols-outlined cursor-pointer">settings</span>
        </button>
      </div>
    </header>
  );
}
