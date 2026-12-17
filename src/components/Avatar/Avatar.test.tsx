// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Avatar } from "./Avatar";

const fotoPrivada =
  "https://bucket.s3.amazonaws.com/foto.jpg?X-Amz-Signature=abc";

it("pede a foto direto do link assinado, sem passar pelo otimizador", () => {
  render(<Avatar nome="Bia Souza" fotoUrl={fotoPrivada} />);
  expect(screen.getByAltText("Foto de Bia Souza")).toHaveAttribute(
    "src",
    fotoPrivada,
  );
});

it("mostra as iniciais quando a foto falha e tenta de novo com outro link", () => {
  const { rerender } = render(
    <Avatar nome="Bia Souza" fotoUrl={fotoPrivada} />,
  );
  fireEvent.error(screen.getByAltText("Foto de Bia Souza"));
  expect(screen.getByText("BS")).toBeInTheDocument();

  rerender(<Avatar nome="Bia Souza" fotoUrl={`${fotoPrivada}2`} />);
  expect(screen.getByAltText("Foto de Bia Souza")).toBeInTheDocument();
});
