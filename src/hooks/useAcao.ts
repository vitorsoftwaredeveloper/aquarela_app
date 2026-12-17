"use client";

import { useCallback, useState } from "react";
import { getApiErrorMessage } from "@/services/apiError";

export function useAcao() {
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const executar = useCallback(async (acao: () => Promise<void>) => {
    setOcupado(true);
    setErro(null);
    try {
      await acao();
    } catch (err) {
      setErro(getApiErrorMessage(err));
    } finally {
      setOcupado(false);
    }
  }, []);

  const limparErro = useCallback(() => setErro(null), []);

  return { ocupado, erro, executar, limparErro };
}
