import { describe, expect, it } from "vitest";
import { cuidadosDe, linhaCuidados, turmaEIdade } from "./crianca";

const crianca = { _id: "c1", nome: "Ana" };

describe("cuidadosDe", () => {
  it("lê alergias e medicações do campo saude devolvido pela API", () => {
    const cuidados = cuidadosDe({
      ...crianca,
      saude: {
        alergias: ["amendoim", "leite"],
        medicacoesContinuas: [
          {
            nome: "Dipirona",
            dose: "10 gotas",
            horario: "09:00",
            observacao: "se febre",
          },
        ],
      },
    });

    expect(cuidados && linhaCuidados(cuidados)).toBe(
      "Alergia: amendoim, leite · 09:00 Dipirona 10 gotas (se febre)",
    );
  });

  it("não gera destaque quando não há alergia nem medicação", () => {
    expect(cuidadosDe({ ...crianca, saude: {} })).toBeNull();
    expect(cuidadosDe(crianca)).toBeNull();
    expect(cuidadosDe(null)).toBeNull();
  });
});

describe("turmaEIdade", () => {
  it("omite o que a criança não tem", () => {
    expect(turmaEIdade(crianca)).toBe("");
    expect(turmaEIdade({ ...crianca, turmaNome: "Sol" })).toBe("Turma Sol");
  });
});
