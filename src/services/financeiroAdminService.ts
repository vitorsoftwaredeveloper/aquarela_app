import { IS_DEV_DATA } from "@/config/env";
import type {
  BalancoMes,
  Inadimplente,
  RelatorioAnual,
  ResultadoDisparoCobrancas,
} from "@/types/financeiroAdmin";
import { api } from "./api";
import { devBalanco, devInadimplentes, devRelatorioAnual } from "./devData";
import {
  normalizarBalanco,
  normalizarInadimplentes,
  normalizarRelatorioAnual,
} from "./financeiroNormalize";
import { exigirItem } from "./unwrap";

export const FinanceiroAdminService = {
  async getBalanco(ano: number): Promise<BalancoMes[]> {
    if (IS_DEV_DATA) return devBalanco();
    const { data } = await api.get("/financeiro/balanco", {
      params: { periodo: String(ano) },
    });
    return normalizarBalanco(data);
  },

  async getRelatorioAnual(ano: number): Promise<RelatorioAnual> {
    if (IS_DEV_DATA) return devRelatorioAnual(ano);
    const { data } = await api.get("/financeiro/relatorio-anual", {
      params: { ano },
    });
    return normalizarRelatorioAnual(data, ano);
  },

  async getInadimplentes(): Promise<Inadimplente[]> {
    if (IS_DEV_DATA) return devInadimplentes;
    const { data } = await api.get("/financeiro/inadimplentes");
    return normalizarInadimplentes(data);
  },

  async dispararCobrancas(dryRun: boolean): Promise<ResultadoDisparoCobrancas> {
    if (IS_DEV_DATA) {
      return {
        dryRun,
        responsaveisNotificados: devInadimplentes.length,
        responsaveisSemToken: 0,
        mensalidadesAtualizadas: dryRun ? 0 : devInadimplentes.length,
      };
    }
    const { data } = await api.post("/financeiro/cobrancas/disparar", {
      dryRun,
    });
    return exigirItem<ResultadoDisparoCobrancas>(data, "disparar as cobranças");
  },
};
