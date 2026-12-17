// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { TurmasService } from "@/services/turmas";
import { TurmasScreen } from "./TurmasScreen";

vi.mock("@/services/turmas", () => ({
  TurmasService: {
    list: async () => [
      {
        _id: "t-1",
        nome: "Girassol",
        faixaEtaria: { min: 2, max: 3 },
        professorIds: ["p-ana"],
      },
    ],
    update: vi.fn(async () => ({})),
  },
}));
vi.mock("@/services/professores", () => ({
  ProfessoresService: {
    list: async () => [
      { _id: "p-ana", nome: "Ana" },
      { _id: "p-rui", nome: "Rui" },
    ],
  },
}));

it("marca e desmarca professoras e salva a seleção", async () => {
  render(<TurmasScreen />);
  await userEvent.click(
    (await screen.findAllByRole("button", { name: /editar/i }))[0],
  );

  const ana = await screen.findByRole("checkbox", { name: "Ana" });
  const rui = screen.getByRole("checkbox", { name: "Rui" });
  expect(ana).toBeChecked();
  expect(rui).not.toBeChecked();

  await userEvent.click(rui);
  await userEvent.click(ana);
  expect(ana).not.toBeChecked();
  expect(rui).toBeChecked();

  await userEvent.click(screen.getByRole("button", { name: /salvar/i }));
  await waitFor(() =>
    expect(TurmasService.update).toHaveBeenCalledWith(
      "t-1",
      expect.objectContaining({ professorIds: ["p-rui"] }),
    ),
  );
});
