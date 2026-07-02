import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/Login/Login.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import Agenda from "./pages/Agenda/Agenda.jsx";
import AlunosLista from "./pages/Alunos/AlunosLista.jsx";
import AlunoForm from "./pages/Alunos/AlunoForm.jsx";
import AlunoDetalhe from "./pages/Alunos/AlunoDetalhe.jsx";
import Financeiro from "./pages/Financeiro/Financeiro.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/agenda"
            element={
              <ProtectedRoute>
                <Agenda />
              </ProtectedRoute>
            }
          />

          <Route
            path="/alunos"
            element={
              <ProtectedRoute>
                <AlunosLista />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alunos/novo"
            element={
              <ProtectedRoute roles={["admin", "recepcao"]}>
                <AlunoForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alunos/:id"
            element={
              <ProtectedRoute>
                <AlunoDetalhe />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alunos/:id/editar"
            element={
              <ProtectedRoute roles={["admin", "recepcao"]}>
                <AlunoForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/financeiro"
            element={
              <ProtectedRoute roles={["admin", "recepcao"]}>
                <Financeiro />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
