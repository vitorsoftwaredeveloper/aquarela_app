import { useResponsavel } from "@/contexts/ResponsavelContext";
import { useFetch } from "@/hooks/useFetch";
import { FinanceiroService } from "@/services/financeiroService";
import type { Mensalidade } from "@/types/financeiro";

export function useMensalidades() {
  const { active, loading: carregandoFilhos } = useResponsavel();
  const { data, loading, error, reload } = useFetch(() => {
    if (carregandoFilhos) return new Promise<Mensalidade[]>(() => {});
    return active
      ? FinanceiroService.listMensalidades(active._id)
      : Promise.resolve([]);
  }, [active?._id, carregandoFilhos]);

  return {
    active,
    meses: data,
    carregando: carregandoFilhos || (loading && !data),
    error,
    reload,
  };
}
