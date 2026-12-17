// @vitest-environment jsdom
import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { signOut } from "aws-amplify/auth";
import { api } from "@/services/api";
import { AuthProvider, useAuth } from "./AuthContext";
import { NotificationsProvider } from "./NotificationsContext";

const { chamadas, sessao } = vi.hoisted(() => ({
  chamadas: [] as string[],
  sessao: { ativa: true },
}));

vi.mock("@/config/env", () => ({
  IS_DEV_DATA: false,
  IS_AUTH_CONFIGURED: true,
  IS_PUSH_CONFIGURED: true,
  ENV: { API_BASE_URL: "http://api.test", FIREBASE: {} },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components", () => ({ ToastStack: () => null }));
vi.mock("@/lib/firebaseMessaging", () => ({
  getFcmToken: async () => "token-do-aparelho",
  onForegroundMessage: async () => () => {},
}));
vi.mock("aws-amplify/auth", () => ({
  fetchAuthSession: async () =>
    sessao.ativa
      ? { tokens: { idToken: { payload: {}, toString: () => "jwt" } } }
      : {},
  signOut: vi.fn(async () => {
    sessao.ativa = false;
    chamadas.push("signOut");
  }),
  signIn: vi.fn(),
  confirmSignIn: vi.fn(),
}));

let sair: () => Promise<void>;

function CapturaLogout() {
  const { logout } = useAuth();
  return <button ref={() => void (sair = logout)} />;
}

const abrirApp = async () => {
  render(
    <AuthProvider>
      <NotificationsProvider>
        <CapturaLogout />
      </NotificationsProvider>
    </AuthProvider>,
  );
  await waitFor(() =>
    expect(chamadas).toContain("post /dispositivos Bearer jwt"),
  );
  chamadas.length = 0;
};

beforeEach(() => {
  chamadas.length = 0;
  sessao.ativa = true;
  localStorage.clear();
  Object.defineProperty(window, "Notification", {
    value: { permission: "granted" },
    configurable: true,
  });
  api.defaults.adapter = async (config) => {
    chamadas.push(
      `${config.method} ${config.url} ${config.headers.Authorization ?? "sem token"}`,
    );
    return {
      data: { data: { _id: "u-1", papel: "responsavel" } },
      status: 200,
      statusText: "",
      headers: {},
      config,
    };
  };
});

it("desliga o push do aparelho enquanto a sessão ainda vale", async () => {
  await abrirApp();

  await act(() => sair());

  expect(chamadas).toEqual([
    "delete /dispositivos/token-do-aparelho Bearer jwt",
    "signOut",
  ]);
});

it("sai mesmo quando a API não responde", async () => {
  await abrirApp();
  api.defaults.adapter = async () => {
    throw new Error("sem rede");
  };

  await act(() => sair());

  expect(signOut).toHaveBeenCalled();
  expect(sessao.ativa).toBe(false);
});
