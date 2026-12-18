// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ConfigPrecosService } from "@/services/configPrecosService";
import { CriancasService } from "@/services/criancas";
import { TurmasService } from "@/services/turmas";
import { CriancaStepper } from "./CriancaStepper";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => "/",
}));
vi.mock("@/contexts/PageTitleContext", () => ({ usePageTitle: () => {} }));

it("remover a foto não apaga o que já foi digitado", async () => {
  vi.spyOn(CriancasService, "getCadastro").mockResolvedValue({
    _id: "c1",
    nome: "Lorena",
    dataNascimento: "2023-01-10",
    cpf: "",
    turmaId: "t",
    fotoUrl: "https://x/f.jpg",
    responsaveis: [],
    saude: { alergias: [], restricoesAlimentares: [], medicacoesContinuas: [] },
    financeiro: { valorMensalidade: 100, diaVencimento: 5 },
  } as never);
  const remover = vi
    .spyOn(CriancasService, "removerFoto")
    .mockResolvedValue(undefined as never);
  vi.spyOn(TurmasService, "list").mockResolvedValue([]);
  vi.spyOn(ConfigPrecosService, "listPlanos").mockResolvedValue([]);

  render(<CriancaStepper criancaId="c1" />);
  await screen.findByDisplayValue("Lorena");
  fireEvent.change(screen.getByLabelText("Nome completo"), {
    target: { value: "Lorena Souza Lima" },
  });
  fireEvent.click(screen.getByRole("button", { name: /remover foto/i }));

  await waitFor(() => expect(remover).toHaveBeenCalledWith("c1"));
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: /remover foto/i })).toBeNull(),
  );
  expect(screen.getByLabelText("Nome completo")).toHaveValue(
    "Lorena Souza Lima",
  );
});
