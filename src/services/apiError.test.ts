import { describe, expect, it } from "vitest";
import { AxiosError, AxiosHeaders } from "axios";
import { getEmailConflito } from "./apiError";

const erroApi = (status: number, error: Record<string, unknown>) =>
  new AxiosError("falhou", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { error },
  });

describe("getEmailConflito", () => {
  it("extrai email e mensagem de EMAIL_IN_USE", () => {
    expect(
      getEmailConflito(
        erroApi(409, {
          code: "EMAIL_IN_USE",
          message: "O e-mail x@ex.com já pertence a um professor.",
          details: { email: "x@ex.com" },
        }),
      ),
    ).toEqual({
      email: "x@ex.com",
      message: "O e-mail x@ex.com já pertence a um professor.",
    });
  });

  it("reconhece EMAIL_DUPLICADO", () => {
    expect(
      getEmailConflito(
        erroApi(400, { code: "EMAIL_DUPLICADO", message: "Repetido." }),
      ),
    ).toMatchObject({ message: "Repetido." });
  });

  it("ignora outros erros", () => {
    expect(
      getEmailConflito(erroApi(409, { code: "CPF_IN_USE", message: "CPF." })),
    ).toBeNull();
    expect(getEmailConflito(new Error("x"))).toBeNull();
  });
});
