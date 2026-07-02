import { useEffect, useState } from "react";

/**
 * Hook simples para chamadas à API: controla loading/erro e expõe `recarregar`
 * para repetir a busca (útil depois de criar/editar algo).
 *
 * `chamada` deve ser uma função sem argumentos que retorna uma Promise (ex:
 * () => alunosApi.listar()). `dependencias` segue a mesma ideia do useEffect:
 * liste tudo que, ao mudar, deve disparar uma nova busca (ex: [id, filtro]).
 *
 * Uso: const { dados, carregando, erro, recarregar } = useApi(() => alunosApi.listar(), []);
 */
export function useApi(chamada, dependencias = []) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let cancelado = false;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- padrão usual de loading/erro para fetch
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, versao]);

  function recarregar() {
    setVersao((v) => v + 1);
  }

  return { dados, carregando, erro, recarregar };
}
