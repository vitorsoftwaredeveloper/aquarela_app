// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useResponsavel } from "@/contexts/ResponsavelContext";
import { EventosService } from "@/services/eventos";
import type { Evento } from "@/types/evento";
import { MuralScreen } from "./MuralScreen";

const { parametros } = vi.hoisted(() => ({
  parametros: { atual: new URLSearchParams() },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => parametros.atual,
}));
vi.mock("@/contexts/ResponsavelContext", () => ({ useResponsavel: vi.fn() }));
vi.mock("@/services/eventos", () => ({ EventosService: { list: vi.fn() } }));

const evento = (id: string, titulo: string, turmaId: string): Evento => ({
  _id: id,
  titulo,
  turmaId,
  data: "2026-12-01T00:00:00.000Z",
  autorId: "prof-1",
  publicado: true,
  fotos: [
    {
      key: `mural/${id}.jpg`,
      nome: "foto.jpg",
      contentType: "image/jpeg",
      tamanho: 1,
      ordem: 0,
      enviadoPor: "prof-1",
      enviadoEm: "2026-12-01T12:00:00.000Z",
    },
  ],
});

it("link da notificação abre o álbum, mesmo da turma do outro filho", async () => {
  vi.mocked(useResponsavel).mockReturnValue({
    active: { _id: "c-1", nome: "Ana", turmaId: "t-1" },
  } as ReturnType<typeof useResponsavel>);
  vi.mocked(EventosService.list).mockResolvedValue([
    evento("e-1", "Festa junina", "t-1"),
    evento("e-2", "Dia das mães", "t-2"),
  ]);
  parametros.atual = new URLSearchParams("evento=e-2");

  render(<MuralScreen />);

  expect(
    await screen.findByRole("button", { name: "Ver foto 1 de Dia das mães" }),
  ).toBeInTheDocument();
  expect(screen.queryByText("Festa junina")).not.toBeInTheDocument();
});
