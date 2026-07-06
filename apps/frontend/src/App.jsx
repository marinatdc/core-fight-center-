import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/Login/Login.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import Agenda from "./pages/Agenda/Agenda.jsx";
import AlunosLista from "./pages/Alunos/AlunosLista.jsx";
import AlunoForm from "./pages/Alunos/AlunoForm.jsx";
import AlunoDetalhe from "./pages/Alunos/AlunoDetalhe.jsx";
import ProfessoresLista from "./pages/Professores/ProfessoresLista.jsx";
import ProfessorForm from "./pages/Professores/ProfessoresForm.jsx";
import ProfessorDetalhe from "./pages/Professores/ProfessorDetalhe.jsx";
import TurmasLista from "./pages/Turmas/TurmasLista.jsx";
import TurmaForm from "./pages/Turmas/TurmaForm.jsx";
import TurmaDetalhe from "./pages/Turmas/TurmaDetalhe.jsx";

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
            path="/professores"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ProfessoresLista />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professores/novo"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ProfessorForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professores/:id/editar"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ProfessorForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/professores/:id"
            element={
              <ProtectedRoute>
                <ProfessorDetalhe />
              </ProtectedRoute>
            }
          />

          <Route
            path="/turmas"
            element={
              <ProtectedRoute>
                <TurmasLista />
              </ProtectedRoute>
            }
          />
          <Route
            path="/turmas/novo"
            element={
              <ProtectedRoute roles={["admin"]}>
                <TurmaForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/turmas/:id"
            element={
              <ProtectedRoute>
                <TurmaDetalhe />
              </ProtectedRoute>
            }
          />
          <Route
            path="/turmas/:id/editar"
            element={
              <ProtectedRoute roles={["admin"]}>
                <TurmaForm />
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
