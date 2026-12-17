// @vitest-environment jsdom
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AnexosService } from "@/services/anexos";
import { UploadAnexo } from "./UploadAnexo";

vi.mock("@/services/anexos", () => ({
  AnexosService: { criarUploadUrl: vi.fn(), subirParaS3: vi.fn() },
}));

const pdf = (nome: string) =>
  new File(["conteudo"], nome, { type: "application/pdf" });

it("mantém os dois anexos quando os uploads terminam juntos", async () => {
  const terminar: (() => void)[] = [];
  vi.mocked(AnexosService.criarUploadUrl).mockImplementation(
    async (_escopo, nome) =>
      ({ uploadUrl: "url", key: `key-${nome}` }) as never,
  );
  vi.mocked(AnexosService.subirParaS3).mockImplementation(
    () => new Promise<void>((resolve) => terminar.push(resolve)),
  );
  const onChange = vi.fn();
  const { container } = render(
    <UploadAnexo escopo="mensagem" anexos={[]} onChange={onChange} />,
  );

  await userEvent.upload(container.querySelector("input")!, [
    pdf("a.pdf"),
    pdf("b.pdf"),
  ]);
  await vi.waitFor(() => expect(terminar).toHaveLength(2));
  await act(async () => terminar.forEach((resolver) => resolver()));

  expect(
    onChange.mock.lastCall?.[0].map((anexo: { key: string }) => anexo.key),
  ).toEqual(["key-a.pdf", "key-b.pdf"]);
  expect(screen.getByText("a.pdf")).toBeInTheDocument();
});
