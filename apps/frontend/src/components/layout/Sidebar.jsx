import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";

const ITENS_NAV = [
  { to: "/dashboard", icone: "dashboard", label: "Dashboard" },
  { to: "/agenda", icone: "calendar_today", label: "Agenda" },
  { to: "/alunos", icone: "groups", label: "Alunos" },
  { to: "/financeiro", icone: "payments", label: "Financeiro" },
];

export default function Sidebar() {
  const { usuario, logout } = useAuth();

  return (
    <aside className="w-66 h-screen fixed left-0 top-0 bg-surface-container border-r border-outline flex-col py-6 z-50 hidden md:flex">
      <div className="px-6 mb-10">
        <h1 className="font-heading text-2xl font-black text-primary uppercase tracking-tighter">
          Core Fight Center
        </h1>
        <p className="text-xs text-on-surface-variant opacity-70 uppercase tracking-widest mt-1">
          Centro de Treinamento
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {ITENS_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              [
                "flex items-center gap-4 px-6 py-4.5 transition-all",
                isActive
                  ? "bg-on-primary text-primary border-r-2 border-primary"
                  : "text-on-surface-variant hover:bg-surface-variant hover:text-secondary",
              ].join(" ")
            }
          >
            <span className="material-symbols-outlined">{item.icone}</span>
            <span className="text-sm font-semibold tracking-wide">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* NOVA MATRÍCULA BUTTON*/}
      <div className="px-4 mb-6">
        <NavLink
          to="/alunos/novo"
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold uppercase tracking-wider text-on-primary-container bg-primary transition-all duration-300 hover:shadow-[0_0_24px_rgba(242,202,80,0.10)] active:scale-[0.98]
        "
        >
          <span className="material-symbols-outlined text-[18px]">
            add
          </span>
          Nova Matrícula
        </NavLink>
      </div>
      

      <div className="flex flex-col gap-3 border-t border-outline-variant pt-6">
        {/* USER BUTTON 
        Realmente necessário?
        */}
        <div className="flex items-center gap-3 px-6 py-2">
          <div className="w-9 h-9 rounded-full bg-surface-variant flex items-center justify-center text-primary font-heading uppercase">
            {usuario?.nome?.[0] || "?"}
          </div>
          <div className="min-w-0">
            <p className="text-sm leading-none truncate">{usuario?.nome}</p>
            <p className="text-[11px] text-on-surface-variant opacity-70 uppercase">{usuario?.role}</p>
          </div>
        </div>
        {/* LOGOUT */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-4 text-on-surface-variant px-6.5 py-3 hover:bg-surface-variant hover:text-error transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="text-sm font-semibold tracking-wide py-1.5">Sair</span>
        </button>
      </div>
    </aside>
  );
}
