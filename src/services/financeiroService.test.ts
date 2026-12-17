import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";
import { FinanceiroService } from "./financeiroService";
import { nomeDaCompetencia } from "@/types/financeiro";

vi.mock("./api", () => ({ api: { get: vi.fn() } }));
vi.mock("@/config/env", () => ({ IS_DEV_DATA: false }));

const mensalidade = (ano: number, mes: number, status: string) => ({
  _id: `${ano}-${mes}`,
  criancaId: "c1",
  ano,
  mes,
  valor: 100,
  status,
});

describe("listMensalidades na virada do ano", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 5, 12));
  });
  afterEach(() => vi.useRealTimers());

  it("mantém a dívida do ano anterior e esconde o que já foi pago nele", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        data: [
          mensalidade(2026, 11, "pago"),
          mensalidade(2026, 12, "atrasado"),
          mensalidade(2027, 1, "pago"),
          mensalidade(2027, 2, "aberto"),
        ],
      },
    });

    const meses = await FinanceiroService.listMensalidades("c1");

    expect(meses.map(nomeDaCompetencia)).toEqual([
      "Dezembro/2026",
      "Janeiro",
      "Fevereiro",
    ]);
  });
});
