import { expect, it } from "vitest";
import { editProfessorSchema } from "./professor";
import { turmaSchema } from "./turma";

it("apagar a formação manda null para a API limpar o campo", () => {
  const valores = editProfessorSchema.cast({
    nome: "Ana",
    email: "a@a.com",
    telefone: "11999999999",
    formacao: "",
  });
  expect(JSON.parse(JSON.stringify(valores))).toHaveProperty("formacao", null);
});

it("apagar a descrição da turma manda null para a API limpar o campo", () => {
  const valores = turmaSchema.cast({
    nome: "Girassol",
    descricao: "",
    idadeMin: 1,
    idadeMax: 2,
    professorIds: ["p1"],
  });
  expect(JSON.parse(JSON.stringify(valores))).toHaveProperty("descricao", null);
});
