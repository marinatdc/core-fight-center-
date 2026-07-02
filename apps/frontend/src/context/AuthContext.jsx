import { useEffect, useState, useCallback } from "react";
import { authApi } from "../api/auth.js";
import { getToken, setToken } from "../api/client.js";
import { AuthContext } from "./authContextBase.js";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // Ao carregar a aplicação, se já existe um token salvo, valida-o contra
  // GET /api/auth/me. É esse fluxo que comprova que a autenticação JWT
  // está realmente de ponta a ponta (front -> back -> banco).
  useEffect(() => {
    async function restaurarSessao() {
      const token = getToken();
      if (!token) {
        setCarregando(false);
        return;
      }
      try {
        const dados = await authApi.me();
        setUsuario(dados);
      } catch {
        setToken(null);
        setUsuario(null);
      } finally {
        setCarregando(false);
      }
    }
    restaurarSessao();
  }, []);

  // O client da API dispara esse evento global quando recebe 401 de qualquer rota.
  useEffect(() => {
    function aoDeslogarPorTokenInvalido() {
      setUsuario(null);
    }
    window.addEventListener("cfc:unauthorized", aoDeslogarPorTokenInvalido);
    return () => window.removeEventListener("cfc:unauthorized", aoDeslogarPorTokenInvalido);
  }, []);

  const login = useCallback(async (email, senha) => {
    setErro(null);
    try {
      const { token, usuario: usuarioLogado } = await authApi.login(email, senha);
      setToken(token);
      setUsuario(usuarioLogado);
      return { sucesso: true };
    } catch (e) {
      const mensagem =
        e.response?.data?.erro ||
        "Não foi possível conectar à API. Verifique se o backend está rodando.";
      setErro(mensagem);
      return { sucesso: false, erro: mensagem };
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUsuario(null);
  }, []);

  const valor = {
    usuario,
    autenticado: Boolean(usuario),
    carregando,
    erro,
    login,
    logout,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
