import { ValidationError } from "yup";
import { describe, expect, it } from "vitest";
import { hojeISO } from "@/utils/data";
import { criancaResponsavelSchema } from "./crianca";

const responsavel = (email: string, usuarioId?: string) => ({
  nome: "Marina",
  cpf: "390.533.447-05",
  parentesco: "Mãe",
  telefone: "(11) 99123-4567",
  email,
  podeRetirar: true,
  usuarioId,
});

const nascidoHa = (anos: number) => {
  const [ano] = hojeISO().split("-").map(Number);
  return `01/01/${ano - anos}`;
};

const errosDe = async (
  responsaveis: ReturnType<typeof responsavel>[],
  dataNascimento = nascidoHa(3),
) => {
  try {
    await criancaResponsavelSchema.validate(
      { nome: "Lorena", dataNascimento, responsaveis, saude: {} },
      { abortEarly: false },
    );
    return [];
  } catch (erro) {
    return (erro as ValidationError).inner.map((e) => e.path);
  }
};

describe("e-mail dos responsáveis", () => {
  it("é opcional a partir do segundo", async () => {
    expect(
      await errosDe([responsavel("a@a.com"), responsavel(""), responsavel("")]),
    ).toEqual([]);
  });

  it("é obrigatório no primeiro", async () => {
    expect(await errosDe([responsavel("")])).toEqual(["responsaveis[0].email"]);
  });

  it("é obrigatório para quem já tem conta", async () => {
    expect(
      await errosDe([responsavel("a@a.com"), responsavel("", "u2")]),
    ).toEqual(["responsaveis[1].email"]);
  });

  it("precisa ser válido quando preenchido", async () => {
    expect(
      await errosDe([responsavel("a@a.com"), responsavel("invalido")]),
    ).toEqual(["responsaveis[1].email"]);
  });
});

describe("idade da criança", () => {
  it("aceita até 12 anos", async () => {
    expect(await errosDe([responsavel("a@a.com")], nascidoHa(12))).toEqual([]);
    expect(await errosDe([responsavel("a@a.com")], nascidoHa(13))).toEqual([
      "dataNascimento",
    ]);
  });
});
