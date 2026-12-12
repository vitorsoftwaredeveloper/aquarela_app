import { describe, expect, it, vi } from "vitest";
import {
  criarVerificadorEmail,
  emailBloqueado,
  mensagemEmail,
  normalizarEmail,
} from "./useVerificacaoEmail";
import type { VerificacaoEmail } from "@/types/usuario";

vi.mock("@/services/usuarios", () => ({ UsuariosService: {} }));

const criar = (consultar: (email: string) => Promise<VerificacaoEmail>) => {
  const mudancas: Record<string, unknown>[] = [];
  const verificador = criarVerificadorEmail(consultar, (estados) =>
    mudancas.push(estados),
  );
  return { ...verificador, mudancas };
};

describe("normalizarEmail", () => {
  it("remove espaços e baixa a caixa", () => {
    expect(normalizarEmail("  Ana@Exemplo.COM ")).toBe("ana@exemplo.com");
    expect(normalizarEmail(undefined)).toBe("");
  });
});

describe("criarVerificadorEmail", () => {
  it("ignora texto que ainda não é um e-mail", async () => {
    const consultar = vi.fn();
    const { verificar } = criar(consultar);

    await expect(verificar("ana@")).resolves.toBeUndefined();
    expect(consultar).not.toHaveBeenCalled();
  });

  it("consulta o e-mail normalizado e publica VERIFICANDO e depois o resultado", async () => {
    const consultar = vi.fn().mockResolvedValue({ status: "LIVRE" });
    const { verificar, mudancas } = criar(consultar);

    await expect(verificar(" Ana@Exemplo.com")).resolves.toEqual({
      status: "LIVRE",
    });

    expect(consultar).toHaveBeenCalledWith("ana@exemplo.com");
    expect(mudancas).toEqual([
      { "ana@exemplo.com": { status: "VERIFICANDO" } },
      { "ana@exemplo.com": { status: "LIVRE" } },
    ]);
  });

  it("reaproveita resultado já conhecido e consulta em andamento", async () => {
    const consultar = vi
      .fn()
      .mockResolvedValue({ status: "EM_USO", papel: "professor" });
    const { verificar, verificarTodos } = criar(consultar);

    await Promise.all([verificar("carla@ex.com"), verificar("CARLA@ex.com")]);
    await verificarTodos(["carla@ex.com"]);

    expect(consultar).toHaveBeenCalledTimes(1);
  });

  it("marca ERRO quando a API falha e tenta de novo na próxima vez", async () => {
    const consultar = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ status: "LIVRE" });
    const { verificar } = criar(consultar);

    await expect(verificar("ana@ex.com")).resolves.toEqual({ status: "ERRO" });
    await expect(verificar("ana@ex.com")).resolves.toEqual({ status: "LIVRE" });
    expect(consultar).toHaveBeenCalledTimes(2);
  });

  it("verificarTodos devolve um estado por posição, inclusive vazios", async () => {
    const consultar = vi.fn(async (email: string) =>
      email.startsWith("prof")
        ? ({ status: "EM_USO", papel: "professor" } as const)
        : ({ status: "LIVRE" } as const),
    );
    const { verificarTodos } = criar(consultar);

    const estados = await verificarTodos(["livre@ex.com", undefined, "prof@ex.com"]);

    expect(estados.map(emailBloqueado)).toEqual([false, false, true]);
  });
});

describe("mensagemEmail", () => {
  it("bloqueia com o papel de quem já usa o e-mail", () => {
    expect(
      mensagemEmail({ status: "EM_USO", papel: "professor" }, "responsavel"),
    ).toEqual({
      tom: "erro",
      texto: "E-mail já usado por um professor. Use outro e-mail.",
    });
  });

  it("explica o vínculo quando o responsável já existe", () => {
    expect(
      mensagemEmail(
        { status: "RESPONSAVEL_EXISTENTE", nome: "João" },
        "responsavel",
      ).texto,
    ).toBe(
      "Responsável já cadastrado: João. A criança será vinculada a esse acesso.",
    );
  });

  it("avisa que o acesso será criado só no contexto de responsável", () => {
    expect(mensagemEmail({ status: "LIVRE" }, "responsavel").texto).toContain(
      "acesso será criado",
    );
    expect(mensagemEmail({ status: "LIVRE" }, "professor").texto).toBe(
      "E-mail disponível.",
    );
  });
});
