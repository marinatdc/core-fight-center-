import { createContext } from "react";

// Mantido em arquivo separado (sem componentes) para não disparar o aviso do
// Fast Refresh sobre misturar exports de componente e não-componente.
export const AuthContext = createContext(null);
