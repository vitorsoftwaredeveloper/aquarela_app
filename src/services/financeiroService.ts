import { api } from "./api";
import { IS_DEV_DATA } from "@/config/env";
import { devMensalidades } from "./devData";
import { exigirItem, unwrapList } from "./unwrap";
import type { Mensalidade, Pagamento } from "@/types/financeiro";
import { anoAtual, MESES, MESES_CURTO } from "@/utils/data";

/** O backend devolve só `mes` (1-12) — deriva os rótulos que a UI usa. */
function normalizarMensalidade(
  raw: Omit<Mensalidade, "mesLabel" | "mesShort">,
): Mensalidade {
  const indice = raw.mes - 1;
  return {
    ...raw,
    mesLabel: MESES[indice] ?? "",
    mesShort: MESES_CURTO[indice] ?? "",
  };
}

// Colapsa chamadas concorrentes de `criarPagamento` para a mesma mensalidade
// numa única request. O modal dispara a cobrança dentro de um `useEffect`; em
// StrictMode (dev) o effect roda mount → unmount → mount, então o POST sai
// duas vezes quase junto e o backend gera duas cobranças PIX. Escopo de módulo
// sobrevive ao remount do StrictMode; a promise é limpa ao concluir.
const cobrancaEmVoo = new Map<string, Promise<Pagamento>>();

/** Mensalidades e pagamentos PIX (responsável). Contrato: §5 e §7. */
export const FinanceiroService = {
  async listMensalidades(criancaId: string): Promise<Mensalidade[]> {
    if (IS_DEV_DATA) return devMensalidades(criancaId);
    const { data } = await api.get("/mensalidades", {
      params: { criancaId },
    });
    return unwrapList<Omit<Mensalidade, "mesLabel" | "mesShort">>(data)
      .filter((m) => m.ano === anoAtual() || m.status !== "pago")
      .map(normalizarMensalidade);
  },

  async criarPagamento(mensalidadeId: string): Promise<Pagamento> {
    if (IS_DEV_DATA) {
      return {
        txid: `dev-${mensalidadeId}-${Date.now()}`,
        pixCopiaECola:
          "00020126580014BR.GOV.BCB.PIX0136aquarela-kids-demo-txid-0000000005204000053039865802BR5910AquarelaKid6009SAO PAULO62070503***6304AB12",
        status: "pendente",
      };
    }
    const emVoo = cobrancaEmVoo.get(mensalidadeId);
    if (emVoo) return emVoo;

    const req = api
      .post("/pagamentos", { mensalidadeId })
      .then(({ data }) => exigirItem<Pagamento>(data, "gerar o PIX"))
      .finally(() => cobrancaEmVoo.delete(mensalidadeId));

    cobrancaEmVoo.set(mensalidadeId, req);
    return req;
  },

  async getPagamento(txid: string): Promise<Pagamento> {
    const { data } = await api.get(`/pagamentos/${txid}`);
    return exigirItem<Pagamento>(data, "consultar o pagamento");
  },

  async registrarPagamentoManual(
    mensalidadeId: string,
    valor: number,
  ): Promise<void> {
    if (IS_DEV_DATA) return;
    await api.post("/pagamentos/manual", { mensalidadeId, valor });
  },
};
