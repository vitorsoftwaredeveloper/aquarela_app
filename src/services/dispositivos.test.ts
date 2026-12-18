import { beforeEach, expect, it, vi } from "vitest";
import { api } from "./api";
import { DispositivosService, temDispositivoRegistrado } from "./dispositivos";

vi.mock("./api", () => ({ api: { post: vi.fn(), delete: vi.fn() } }));
vi.mock("@/config/env", () => ({ IS_DEV_DATA: false }));

const memoria = new Map<string, string>();
vi.mock("@/storage/localStorage", () => ({
  storage: {
    get: (chave: string) => memoria.get(chave) ?? null,
    set: (chave: string, valor: string) => memoria.set(chave, valor),
    remove: (chave: string) => memoria.delete(chave),
  },
}));

beforeEach(() => memoria.clear());

it("registro que falhou no servidor não conta como dispositivo ativo", async () => {
  vi.mocked(api.post).mockRejectedValue(new Error("rede"));

  await expect(
    DispositivosService.registrar("tok", "android", false),
  ).rejects.toThrow();

  expect(temDispositivoRegistrado()).toBe(false);
});
