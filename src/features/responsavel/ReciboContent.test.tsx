// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { Mensalidade } from "@/types/financeiro";
import { ReciboContent } from "./ReciboContent";

vi.mock("@/components/Logo", () => ({
  Logo: () => null,
  LogoFull: () => null,
}));
vi.mock("next/image", () => ({ default: () => null }));

const paga: Mensalidade = {
  _id: "m1",
  criancaId: "c1",
  ano: 2026,
  mes: 12,
  mesLabel: "Dezembro",
  mesShort: "Dez",
  valor: 890,
  status: "pago",
  updatedAt: "2026-12-15T12:00:00.000Z",
};

it("mensalidade paga em dinheiro mostra a forma, a data e o id reais", () => {
  render(
    <ReciboContent
      mensalidade={{
        ...paga,
        pagamento: {
          metodo: "dinheiro",
          pagoEm: "2026-12-10T14:00:00.000Z",
          txid: "tx-123",
          valor: 890,
        },
      }}
      crianca={{ nome: "Lorena" }}
    />,
  );

  expect(screen.getByText("Dinheiro")).toBeInTheDocument();
  expect(screen.queryByText("PIX")).toBeNull();
  expect(screen.getByText("10/12/2026")).toBeInTheDocument();
  expect(screen.getByText("tx-123")).toBeInTheDocument();
  expect(screen.queryByText("m1")).toBeNull();
});
