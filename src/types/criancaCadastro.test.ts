import { afterEach, describe, expect, it, vi } from "vitest";
import { idadeEmAnos, textoIdade } from "./criancaCadastro";

describe("idadeEmAnos", () => {
  afterEach(() => vi.useRealTimers());

  it("na véspera do aniversário ainda não completou o ano", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T13:00:00Z"));
    expect(idadeEmAnos("2023-12-18")).toBe(2);
  });

  it("no dia do aniversário completa o ano", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T13:00:00Z"));
    expect(idadeEmAnos("2023-12-18")).toBe(3);
  });

  it("sem data válida não tem idade", () => {
    expect(idadeEmAnos("")).toBeNull();
    expect(idadeEmAnos("18/12/2023")).toBeNull();
  });
});

it("textoIdade usa singular para 1 ano", () => {
  expect(textoIdade(1)).toBe("1 ano");
  expect(textoIdade(3)).toBe("3 anos");
});
