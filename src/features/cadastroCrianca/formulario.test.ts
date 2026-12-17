import { describe, expect, it } from "vitest";
import type { CriancaCadastro } from "@/types/criancaCadastro";
import {
  cadastroParaFormulario,
  formularioParaCadastro,
  novoResponsavel,
} from "./formulario";

const cadastro: Partial<CriancaCadastro> = {
  nome: "Lorena",
  dataNascimento: "2023-01-01T00:00:00.000Z",
  responsaveis: [
    {
      nome: "Marina",
      cpf: "39053344705",
      parentesco: "mãe",
      telefone: "11991234567",
      email: "marina@ex.com",
      podeRetirar: false,
      usuarioId: "u1",
    },
  ],
};

describe("cadastro da criança no formulário", () => {
  it("abre com os valores mascarados e grava de volta sem máscara", () => {
    const form = cadastroParaFormulario(cadastro, novoResponsavel(true));
    expect(form.dataNascimento).toBe("01/01/2023");
    expect(form.responsaveis[0]).toMatchObject({
      cpf: "390.533.447-05",
      telefone: "(11) 99123-4567",
    });

    const salvo = formularioParaCadastro(form);
    expect(salvo.dataNascimento).toBe("2023-01-01");
    expect(salvo.responsaveis).toEqual(cadastro.responsaveis);
  });

  it("abre um responsável em branco quando o cadastro não tem nenhum", () => {
    const form = cadastroParaFormulario({}, novoResponsavel(true));
    expect(form.responsaveis).toEqual([novoResponsavel(true)]);
  });
});
