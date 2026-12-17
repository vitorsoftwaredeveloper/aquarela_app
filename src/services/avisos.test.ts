import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";
import { AvisosService } from "./avisos";

vi.mock("@/config/env", () => ({
  ENV: { API_BASE_URL: "" },
  IS_DEV_DATA: false,
}));
vi.mock("./api", () => ({ api: { get: vi.fn(), put: vi.fn() } }));

const aviso = { _id: "a-1", titulo: "Reunião", corpo: "Sexta às 18h" };

describe("AvisosService", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T22:30:00-03:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("aviso publicado depois das 21h aparece como Hoje", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: { data: [{ ...aviso, createdAt: "2026-12-18T01:00:00.000Z" }] },
    });

    const [publicado] = await AvisosService.list();

    expect(publicado.dataLabel).toBe("Hoje");
  });

  it("editar para todas as turmas manda turmaId null em vez de omitir", async () => {
    vi.mocked(api.put).mockResolvedValue({
      data: { data: { ...aviso, turmaId: null } },
    });

    const salvo = await AvisosService.update("a-1", {
      titulo: aviso.titulo,
      corpo: aviso.corpo,
      turmaId: undefined,
    });

    expect(api.put).toHaveBeenCalledWith("/avisos/a-1", {
      titulo: aviso.titulo,
      corpo: aviso.corpo,
      turmaId: null,
    });
    expect(salvo.turmaId).toBeUndefined();
  });
});
