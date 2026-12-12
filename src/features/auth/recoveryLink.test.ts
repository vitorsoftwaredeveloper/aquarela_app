import { describe, expect, it } from "vitest";
import {
  isDeadLinkError,
  isUnknownUserError,
  parseRecoveryHash,
} from "./recoveryLink";

describe("parseRecoveryHash", () => {
  it("lê usuário e código do fragmento", () => {
    expect(parseRecoveryHash("#u=64084498-3001&c=123456")).toEqual({
      username: "64084498-3001",
      code: "123456",
    });
  });

  it("aceita fragmento sem #", () => {
    expect(parseRecoveryHash("c=999&u=abc")).toEqual({
      username: "abc",
      code: "999",
    });
  });

  it("devolve null quando falta parte do link", () => {
    expect(parseRecoveryHash("")).toBeNull();
    expect(parseRecoveryHash("#u=abc")).toBeNull();
    expect(parseRecoveryHash("#c=123")).toBeNull();
    expect(parseRecoveryHash("#u=%20&c=123")).toBeNull();
  });
});

describe("erros do link", () => {
  it("reconhece link vencido ou inválido", () => {
    expect(isDeadLinkError({ name: "ExpiredCodeException" })).toBe(true);
    expect(isDeadLinkError({ name: "CodeMismatchException" })).toBe(true);
    expect(isDeadLinkError({ name: "UserNotFoundException" })).toBe(true);
    expect(isDeadLinkError({ name: "InvalidPasswordException" })).toBe(false);
    expect(
      isDeadLinkError({
        name: "ResourceNotFoundException",
        message: "Username/client id combination not found.",
      }),
    ).toBe(true);
    expect(
      isDeadLinkError({
        name: "ResourceNotFoundException",
        message: "User pool client does not exist.",
      }),
    ).toBe(false);
    expect(isDeadLinkError(null)).toBe(false);
  });

  it("reconhece conta inexistente", () => {
    expect(isUnknownUserError({ name: "UserNotFoundException" })).toBe(true);
    expect(
      isUnknownUserError({
        name: "ResourceNotFoundException",
        message: "Username/client id combination not found.",
      }),
    ).toBe(true);
    expect(isUnknownUserError(new Error("x"))).toBe(false);
  });
});
