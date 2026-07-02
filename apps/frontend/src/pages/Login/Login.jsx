import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import Input from "../../components/input/Input.jsx";

export default function Login() {
  const { login, autenticado } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  if (autenticado) {
    const destino = location.state?.from?.pathname || "/dashboard";
    return <Navigate to={destino} replace />;
  }

  async function aoSubmeter(e) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    const resultado = await login(email, senha);
    setEnviando(false);

    if (resultado.sucesso) {
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } else {
      setErro(resultado.erro);
    }
  }

  return (
    <div
      className="min-h-screen flex items-stretch overflow-hidden bg-background"
      style={{
        background:
          "radial-gradient(circle at 20% 30%, #121414 0%, #1e2020 40%, #474746 70%, rgba(254,228,0,0.06) 100%), radial-gradient(circle at 80% 70%, #121414 0%, #1e2020 50%, rgba(254,228,0,0.06) 100%)",
      }}
    >
      <div className="w-full flex flex-col items-center justify-center relative px-6">
        <main className="relative z-10 w-full max-w-100">

          {/* Logo */}
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="relative mb-4 group">
              <div className="absolute -inset-4 rounded-full bg-primary-fixed/20 blur-xl opacity-50" />
              <h1 className="relative font-heading text-5xl font-black uppercase tracking-tighter text-primary">
                Core <span className="text-primary-fixed">Fight</span> Center
              </h1>
            </div>
            <p className="text-xs uppercase tracking-widest text-on-surface-variant opacity-80">
              Portal de Acesso da Equipe
            </p>
          </div>

          {/* Card */}
          <div className="bg-surface-container/60 backdrop-blur-xl border border-outline-variant/30 rounded-lg shadow-2xl overflow-hidden">
            <div className="p-8">
              <form className="space-y-8" onSubmit={aoSubmeter}>
                <Input
                  id="email"
                  name="email"
                  label="E-mail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@corefight.com"
                  icon="mail"
                  required
                />
                <Input
                  id="senha"
                  name="senha"
                  label="Senha"
                  type={mostrarSenha ? "text" : "password"}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  icon="lock"
                  required
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((v) => !v)}
                      className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined">
                        {mostrarSenha ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  }
                />
                {erro && (
                  <div className="bg-error/10 border border-error/30 text-error text-sm rounded-lg px-4 py-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">warning</span>
                    {erro}
                  </div>
                )}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={enviando}
                    className="w-full font-heading font-bold text-lg py-2.5 uppercase tracking-tighter flex items-center justify-center gap-2 rounded-lg transition-all active:scale-[0.98] disabled:opacity-60 bg-primary-fixed text-on-primary-fixed hover:shadow-[0_0_20px_rgba(242,202,80,0.5)] cursor-pointer"
                  >
                    {enviando ? (
                      <>
                        <span className="material-symbols-outlined animate-spin">progress_activity</span>
                        Autenticando...
                      </>
                    ) : (
                      <>
                        ENTRAR
                        <span className="material-symbols-outlined">bolt</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
              <div className="mt-8 pt-5 border-t border-outline-variant/30 flex items-center justify-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary-fixed" />
                  <span className="text-[11px] text-on-surface-variant">Acesso Administrador</span>
                </div>
              </div>
            </div>
          </div>
          
          {/*FOOTER*/}
          <footer className="mt-8 text-center">
            <p className="text-[11px] text-on-surface-variant/60 uppercase tracking-tighter">
              © 2026 Core Fight Center. Forje Seu Legado.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
