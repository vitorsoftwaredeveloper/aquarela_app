// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { aniversariantesDoMes, diasDoCalendario } from "./aniversariantes";
import { CalendarioAniversariantes } from "./CalendarioAniversariantes";

const crianca = (nome: string, dataNascimento: string) => ({
  _id: nome,
  nome,
  dataNascimento,
});

describe("aniversariantesDoMes", () => {
  it("traz só o mês atual, em ordem de dia", () => {
    const lista = aniversariantesDoMes(
      [
        crianca("Theo", "2016-12-31T00:00:00.000Z"),
        crianca("Bia", "2020-11-05"),
        crianca("Alice", "2023-12-05"),
      ],
      "2026-12-30",
    );
    expect(lista.map(({ nome, dia }) => [nome, dia])).toEqual([
      ["Alice", 5],
      ["Theo", 31],
    ]);
  });
});

describe("diasDoCalendario", () => {
  it("alinha o dia 1 com o dia da semana", () => {
    const dias = diasDoCalendario("2026-12-30");
    expect(dias.slice(0, 3)).toEqual([null, null, 1]);
    expect(dias.at(-1)).toBe(31);
  });

  it("respeita ano bissexto", () => {
    expect(diasDoCalendario("2028-02-10").at(-1)).toBe(29);
    expect(diasDoCalendario("2027-02-10").at(-1)).toBe(28);
  });
});

describe("CalendarioAniversariantes", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 30, 12));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("mostra os nomes e marca quem faz aniversário hoje", () => {
    render(
      <CalendarioAniversariantes
        aniversariantes={[
          { id: "1", nome: "Lorena Souza", dia: 30 },
          { id: "2", nome: "Theo Martins", dia: 31 },
        ]}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Aniversariantes de dezembro" }),
    ).toBeInTheDocument();
    const [lorena, theo] = screen.getAllByRole("listitem");
    expect(lorena).toHaveTextContent("30Lorena SouzaHoje");
    expect(theo).toHaveTextContent("31Theo Martins");
    expect(theo).not.toHaveTextContent("Hoje");
  });

  it("avisa quando o mês não tem ninguém", () => {
    render(<CalendarioAniversariantes aniversariantes={[]} />);
    expect(
      screen.getByText("Nenhum aniversariante este mês."),
    ).toBeInTheDocument();
  });
});
