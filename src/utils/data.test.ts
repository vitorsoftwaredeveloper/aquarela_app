import { afterEach, describe, expect, it, vi } from "vitest";
import {
  dataBrParaIso,
  diaDoInstanteISO,
  formatarDiaMesAno,
  diasAtrasISO,
  formatarDia,
  hojeISO,
  isoParaDataBr,
  maskDataBr,
} from "./data";

describe("maskDataBr", () => {
  it.each([
    ["1", "1"],
    ["15", "15"],
    ["150", "15/0"],
    ["15032", "15/03/2"],
    ["150320229", "15/03/2022"],
    ["15/03/2022", "15/03/2022"],
  ])("formata enquanto se digita: %s", (digitado, esperado) => {
    expect(maskDataBr(digitado)).toBe(esperado);
  });
});

describe("dataBrParaIso", () => {
  it("converte data real, incluindo 29 de fevereiro bissexto", () => {
    expect(dataBrParaIso("29/02/2024")).toBe("2024-02-29");
  });

  it.each([
    "29/02/2023",
    "31/04/2024",
    "00/01/2024",
    "01/13/2024",
    "1/1/24",
    "",
  ])("rejeita data que não existe ou está incompleta: %s", (data) => {
    expect(dataBrParaIso(data)).toBe("");
  });
});

describe("isoParaDataBr", () => {
  it("usa o dia escrito na string, sem passar pelo fuso", () => {
    expect(isoParaDataBr("2024-01-01T00:00:00.000Z")).toBe("01/01/2024");
  });

  it("devolve vazio para valor ausente", () => {
    expect(isoParaDataBr("")).toBe("");
  });
});

describe("formatarDia", () => {
  it("não volta um dia quando a API manda meia-noite UTC", () => {
    expect(formatarDia("2024-01-01T00:00:00.000Z")).toBe("01/01/2024");
  });
});

describe("diaDoInstanteISO", () => {
  it("usa o dia local do instante, não o dia em UTC", () => {
    expect(diaDoInstanteISO("2026-12-18T01:30:00.000Z")).toBe("2026-12-17");
    expect(
      formatarDiaMesAno(diaDoInstanteISO("2026-12-18T01:00:00.000Z")),
    ).toContain("17");
  });
});

describe("datas relativas a hoje", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("usa o dia local mesmo tarde da noite", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 1, 23, 30));
    expect(hojeISO()).toBe("2026-03-01");
    expect(diasAtrasISO(1)).toBe("2026-02-28");
  });
});
