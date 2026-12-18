import { useCallback } from "react";
import { useResponsavel } from "@/contexts/ResponsavelContext";
import { useFetch } from "@/hooks/useFetch";
import { FinanceiroService } from "@/services/financeiroService";
import type { Mensalidade } from "@/types/financeiro";

interface MensalidadesDoFilho {
  criancaId: string | null;
  meses: Mensalidade[];
}

export function useMensalidades() {
  const {
    active,
    loading: carregandoFilhos,
    recarregarInadimplencia,
  } = useResponsavel();
  const criancaId = active?._id ?? null;
  const { data, loading, error, reload } =
    useFetch<MensalidadesDoFilho>(async () => {
      if (carregandoFilhos) return new Promise<MensalidadesDoFilho>(() => {});
      return {
        criancaId,
        meses: criancaId
          ? await FinanceiroService.listMensalidades(criancaId)
          : [],
      };
    }, [criancaId, carregandoFilhos]);
  const doFilhoAtivo = data?.criancaId === criancaId ? data.meses : null;

  const aposPagar = useCallback(() => {
    reload();
    recarregarInadimplencia();
  }, [reload, recarregarInadimplencia]);

  return {
    active,
    meses: doFilhoAtivo,
    carregando: carregandoFilhos || (!doFilhoAtivo && !error),
    error: loading ? null : error,
    reload,
    aposPagar,
  };
}
