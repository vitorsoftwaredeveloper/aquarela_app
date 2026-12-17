import { describe, expect, it } from "vitest";
import type { PlanoConfig } from "@/types/configPrecos";
import { detectarPlano, mensalidadeDoPlano } from "./planoDaMensalidade";

const mensal = {
  nome: "Mensal Integral",
  valorMensal: 1490,
  descontos: [],
} as unknown as PlanoConfig;
const diaria = {
  nome: "Diária Integral",
  valorMensal: 0,
  valorDiario: 94.5,
  descontos: [],
} as unknown as PlanoConfig;

describe("detectarPlano", () => {
  it("reconhece o plano mensal pelo valor", () => {
    expect(detectarPlano(1490, [diaria, mensal]).nome).toBe("Mensal Integral");
  });

  it.each([1, 7, 13, 31])(
    "recupera os dias de uma diária com centavos: %i dias",
    (dias) => {
      const salvo = mensalidadeDoPlano(diaria, dias);
      expect(detectarPlano(salvo, [mensal, diaria])).toEqual({
        nome: "Diária Integral",
        dias,
      });
    },
  );

  it("não atribui plano a um valor combinado ou ausente", () => {
    expect(detectarPlano(1234, [mensal, diaria]).nome).toBe("");
    expect(detectarPlano(undefined, [mensal, diaria]).nome).toBe("");
  });

  it("ignora diária sem preço", () => {
    const gratis = { ...diaria, valorDiario: 0 };
    expect(detectarPlano(0, [gratis]).nome).toBe("");
  });
});
