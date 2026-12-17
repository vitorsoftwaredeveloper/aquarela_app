import { describe, it, expect } from "vitest";
import {
  normalizarBalanco,
  normalizarInadimplentes,
  normalizarRelatorioAnual,
} from "./financeiroNormalize";

describe("normalizarBalanco", () => {
  it("rotula cada mês devolvido pela API", () => {
    expect(
      normalizarBalanco({
        data: [{ ano: 2026, mes: 7, entradas: 100, despesas: 40, saldo: 60 }],
      }),
    ).toEqual([
      { ano: 2026, mes: 7, mesLabel: "Jul", entradas: 100, despesas: 40 },
    ]);
  });

  it.each([undefined, null, {}, { data: "oops" }, { data: { meses: 1 } }])(
    "devolve lista vazia para resposta fora do formato: %j",
    (resposta) => {
      expect(normalizarBalanco(resposta)).toEqual([]);
    },
  );

  it("troca valores ausentes por zero", () => {
    expect(normalizarBalanco([{ mes: 1 }])[0]).toMatchObject({
      entradas: 0,
      despesas: 0,
    });
  });
});

describe("normalizarInadimplentes", () => {
  it("agrupa por criança o formato real da API: uma linha por mensalidade atrasada", () => {
    const lista = normalizarInadimplentes({
      data: [
        {
          mensalidade: {
            _id: "m1",
            criancaId: "c1",
            ano: 2026,
            mes: 5,
            valor: 890,
            status: "atrasado",
          },
          crianca: {
            _id: "c1",
            nome: "Lorena Souza",
            responsaveis: [
              { nome: "Marina Souza", telefone: "(11) 99000-0000" },
            ],
          },
        },
        {
          mensalidade: {
            _id: "m2",
            criancaId: "c1",
            ano: 2026,
            mes: 6,
            valor: 890,
            status: "atrasado",
          },
          crianca: {
            _id: "c1",
            nome: "Lorena Souza",
            responsaveis: [
              { nome: "Marina Souza", telefone: "(11) 99000-0000" },
            ],
          },
        },
      ],
    });
    expect(lista).toHaveLength(1);
    expect(lista[0].criancaNome).toBe("Lorena Souza");
    expect(lista[0].mesesEmAtraso).toBe(2);
    expect(lista[0].valorTotal).toBe(1780);
    expect(lista[0].responsavelContato).toBe("(11) 99000-0000");
  });

  it("extrai inadimplenteDesde como a menor data entre as competências do mesmo filho", () => {
    const lista = normalizarInadimplentes({
      data: [
        {
          mensalidade: {
            _id: "m1",
            criancaId: "c1",
            valor: 890,
            inadimplenteDesde: "2026-10-10T03:00:00.000Z",
          },
          crianca: { _id: "c1", nome: "Lorena Souza", responsaveis: [] },
        },
        {
          mensalidade: {
            _id: "m2",
            criancaId: "c1",
            valor: 890,
            inadimplenteDesde: "2026-09-10T03:00:00.000Z",
          },
          crianca: { _id: "c1", nome: "Lorena Souza", responsaveis: [] },
        },
      ],
    });
    expect(lista[0].inadimplenteDesde).toBe("2026-09-10T03:00:00.000Z");
  });

  it("NÃO quebra quando a resposta já vem no formato antigo (flat, sem mensalidade/crianca)", () => {
    const lista = normalizarInadimplentes({
      data: [{ criancaId: "c9" }],
    });
    expect(lista).toHaveLength(1);
    expect(lista[0].valorTotal).toBe(0);
  });

  it("NÃO quebra com payload inesperado (regressão do crash de toLocaleString)", () => {
    expect(normalizarInadimplentes(undefined)).toEqual([]);
    expect(normalizarInadimplentes({ formatoInesperado: true })).toEqual([]);
    expect(normalizarInadimplentes({ data: "oops" })).toEqual([]);
  });
});

describe("normalizarRelatorioAnual", () => {
  it("completa os 12 meses quando a API manda só os meses com movimento", () => {
    const relatorio = normalizarRelatorioAnual(
      {
        data: {
          ano: 2025,
          meses: [{ mes: 3, pagamentos: 900, despesas: 400 }],
        },
      },
      2025,
    );
    expect(relatorio.meses).toHaveLength(12);
    expect(relatorio.meses[2]).toEqual({
      mes: 3,
      pagamentos: 900,
      despesas: 400,
      saldo: 500,
      quantidadePagamentos: 0,
    });
    expect(relatorio.meses[0].pagamentos).toBe(0);
  });

  it("preserva o saldo que a API mandou em vez de recalcular", () => {
    const relatorio = normalizarRelatorioAnual(
      {
        data: { meses: [{ mes: 1, pagamentos: 100, despesas: 40, saldo: 55 }] },
      },
      2025,
    );
    expect(relatorio.meses[0].saldo).toBe(55);
  });

  it("marca origem consolidado só quando a API diz isso", () => {
    expect(
      normalizarRelatorioAnual({ data: { origem: "consolidado" } }, 2025)
        .origem,
    ).toBe("consolidado");
    expect(normalizarRelatorioAnual({ data: {} }, 2025).origem).toBe(
      "calculado",
    );
  });

  it("cai no ano pedido e numa lista de anos usável quando a API omite", () => {
    const relatorio = normalizarRelatorioAnual({ data: {} }, 2024);
    expect(relatorio.ano).toBe(2024);
    expect(relatorio.anosDisponiveis).toEqual([2024]);
  });

  it("NÃO quebra com payload inesperado", () => {
    const relatorio = normalizarRelatorioAnual(undefined, 2025);
    expect(relatorio.criancas).toEqual([]);
    expect(relatorio.meses).toHaveLength(12);
    expect(relatorio.totais.pagamentos).toBe(0);
  });
});
