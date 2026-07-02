import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

/**
 * Protege rotas que exigem login. Se `roles` for informado, também exige
 * que o usuário tenha uma das roles permitidas (admin, recepcao, professor, aluno).
 */
export default function ProtectedRoute({ children, roles }) {
  const { autenticado, carregando, usuario } = useAuth();
  const location = useLocation();

  if (carregando) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-on-surface-variant">
          <span className="material-symbols-outlined animate-spin">progress_activity</span>
          <span className="font-body uppercase text-sm tracking-widest">Verificando sessão...</span>
        </div>
      </div>
    );
  }

  if (!autenticado) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(usuario?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
