import { api } from "./api";
import { IS_DEV_DATA } from "@/config/env";
import { storage } from "@/storage/localStorage";
import type { Plataforma } from "@/utils/device";

const TOKEN_KEY = "fcmToken";
const LIMITE_REMOCAO_MS = 5000;

export const temDispositivoRegistrado = (): boolean =>
  !!storage.get<string>(TOKEN_KEY);

export async function esquecerDispositivo(): Promise<void> {
  const token = storage.get<string>(TOKEN_KEY);
  if (!token) return;
  storage.remove(TOKEN_KEY);
  await DispositivosService.remover(token).catch(() => {});
}

/** Registro de dispositivo (Web Push/FCM). Contrato: docs/03-Backend.md §Notificações push. */
export const DispositivosService = {
  /** Upsert idempotente por token — reenviar não duplica. */
  async registrar(
    token: string,
    plataforma: Plataforma,
    instalado: boolean,
  ): Promise<void> {
    if (IS_DEV_DATA) return;
    storage.set(TOKEN_KEY, token);
    await api.post("/dispositivos", { token, plataforma, instalado });
  },

  /** Token de terceiro é no-op silencioso (204) no backend. */
  async remover(token: string): Promise<void> {
    if (IS_DEV_DATA) return;
    await api.delete(`/dispositivos/${token}`, { timeout: LIMITE_REMOCAO_MS });
  },
};
