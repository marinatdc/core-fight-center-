import { useEffect, useState } from "react";

export function useApi(chamada, dependencias = []) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let cancelado = false;

    setCarregando(true);
    setErro(null);

    chamada()
      .then((resultado) => {
        if (!cancelado) setDados(resultado);
      })
      .catch((e) => {
        if (!cancelado) {
          setErro(
            e.response?.data?.erro ||
              "Não foi possível carregar os dados. Verifique se o backend (API) está rodando."
          );
        }
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [...dependencias, versao]);

  function recarregar() {
    setVersao((v) => v + 1);
  }

  return { dados, carregando, erro, recarregar };
}
