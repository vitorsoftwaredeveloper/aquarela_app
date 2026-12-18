// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useAuth } from "@/contexts/AuthContext";
import { RoleGuard } from "./RoleGuard";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: vi.fn() }));

it("logado sem papel vê o aviso e o botão de sair, não um splash eterno", () => {
  vi.mocked(useAuth).mockReturnValue({
    user: { id: "u", email: "a@a.com", role: null },
    loading: false,
    isAuthenticated: true,
    logout: vi.fn(),
  } as never);

  render(
    <RoleGuard role="responsavel">
      <p>conteúdo</p>
    </RoleGuard>,
  );

  expect(screen.getByRole("button", { name: "Sair" })).toBeInTheDocument();
  expect(screen.queryByText("conteúdo")).toBeNull();
});
