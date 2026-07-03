import { NavLink } from "react-router-dom";

export default function ButtonLink({
  to,
  icon,
  children,
  className = "",
}) {
  return (
    <NavLink
      to={to}
      className={`
        w-full flex items-center justify-center gap-2
        py-3 rounded-lg
        text-sm font-bold uppercase tracking-wider
        text-on-primary-container bg-primary
        transition-all duration-300
        hover:shadow-[0_0_24px_rgba(242,202,80,0.10)]
        active:scale-[0.98]
        ${className}
      `}
    >
      {icon && (
        <span className="material-symbols-outlined text-[18px]">
          {icon}
        </span>
      )}

      {children}
    </NavLink>
  );
}