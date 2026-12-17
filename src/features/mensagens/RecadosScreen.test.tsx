// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { useTheme } from "@/contexts/ThemeContext";
import { MensagensService } from "@/services/mensagens";
import type { Mensagem } from "@/types/mensagem";
import { RecadosScreen } from "./RecadosScreen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn() }) }));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { usuarioId: "pai", role: "responsavel" } }),
}));
vi.mock("@/contexts/ThemeContext", () => ({ useTheme: vi.fn() }));
vi.mock("@/services/criancas", () => ({
  CriancasService: { getById: async () => ({ _id: "c-1", nome: "Bia" }) },
}));
vi.mock("@/services/mensagens", () => ({
  MensagensService: { listar: vi.fn() },
}));

const recado = (autorId: string, autorNome: string, dia: number): Mensagem => ({
  id: `${autorId}-${dia}`,
  criancaId: "c-1",
  autorId,
  autorNome,
  autorPapel: "professor",
  corpo: "Oi",
  anexos: [],
  status: "enviada",
  createdAt: `2026-12-0${dia}T12:00:00.000Z`,
});

const usarTema = (mode: "light" | "dark") =>
  vi.mocked(useTheme).mockReturnValue({ mode } as ReturnType<typeof useTheme>);

const coresDe = async (nome: string) =>
  (await screen.findAllByText(`Tia(o) ${nome}`)).map(
    (remetente) => remetente.style.color,
  );

beforeEach(() => {
  vi.mocked(MensagensService.listar).mockResolvedValue([
    recado("pai", "Pai", 1),
    recado("ana", "Ana", 2),
    recado("rui", "Rui", 3),
    recado("ana", "Ana", 4),
  ]);
});

it("cada remetente tem uma cor só, que acompanha a troca de tema", async () => {
  usarTema("light");
  const { rerender } = render(<RecadosScreen criancaId="c-1" />);

  const [ana, anaDeNovo] = await coresDe("Ana");
  const [rui] = await coresDe("Rui");
  expect(ana).toBe(anaDeNovo);
  expect(ana).not.toBe(rui);

  usarTema("dark");
  rerender(<RecadosScreen criancaId="c-1" />);
  const [anaNoEscuro] = await coresDe("Ana");
  expect(anaNoEscuro).not.toBe(ana);

  usarTema("light");
  rerender(<RecadosScreen criancaId="c-1" />);
  expect(await coresDe("Ana")).toEqual([ana, ana]);
});
