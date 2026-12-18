// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ConfigPrecosService } from "@/services/configPrecosService";
import { PlanosTab } from "./PlanosTab";

it("apagar o valor diário (opcional) não zera o valor mensal", async () => {
  vi.spyOn(ConfigPrecosService, "get").mockResolvedValue({
    planos: [
      {
        nome: "Integral",
        tipo: "integral",
        valorMensal: 1490,
        valorDiario: 95,
        descontos: [],
      },
    ],
    inadimplencia: { diasCarencia: 10 },
  } as never);
  const salvar = vi
    .spyOn(ConfigPrecosService, "update")
    .mockImplementation(async (payload) => payload as never);

  render(<PlanosTab />);
  fireEvent.change(await screen.findByLabelText(/Valor diário/), {
    target: { value: "" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

  await waitFor(() => expect(salvar).toHaveBeenCalled());
  expect(salvar.mock.calls[0][0].planos[0]).toMatchObject({
    valorMensal: 1490,
    valorDiario: null,
  });
});
