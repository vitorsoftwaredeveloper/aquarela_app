import { IS_DEV_DATA } from "@/config/env";
import type { Aviso, NovoAviso } from "@/types/aviso";
import { diaDoInstanteISO } from "@/utils/data";
import { rotuloDoDia } from "./agendaTraducao";
import { api } from "./api";
import { devAvisos } from "./devData";
import { exigirItem, unwrapList } from "./unwrap";

interface AvisoRaw {
  _id: string;
  titulo: string;
  corpo: string;
  turmaId?: string | null;
  createdAt?: string;
}

const toAviso = (raw: AvisoRaw): Aviso => ({
  id: raw._id,
  titulo: raw.titulo,
  corpo: raw.corpo,
  turmaId: raw.turmaId ?? undefined,
  dataLabel: raw.createdAt ? rotuloDoDia(diaDoInstanteISO(raw.createdAt)) : "—",
});

/**
 * Avisos visíveis ao responsável: o backend já filtra por turma da(s)
 * criança(s) vinculada(s) + avisos globais (docs/03-Backend.md
 * §"Avisos (mural)") — o front só exibe o que vier.
 */
export const AvisosService = {
  async list(): Promise<Aviso[]> {
    if (IS_DEV_DATA) return devAvisos;
    const { data } = await api.get("/avisos");
    return unwrapList<AvisoRaw>(data).map(toAviso);
  },

  async create(payload: NovoAviso): Promise<Aviso> {
    if (IS_DEV_DATA) {
      return { ...payload, id: `dev-${Date.now()}`, dataLabel: "Hoje" };
    }
    const { data } = await api.post("/avisos", payload);
    return toAviso(exigirItem<AvisoRaw>(data, "publicar o aviso"));
  },

  async update(id: string, payload: NovoAviso): Promise<Aviso> {
    if (IS_DEV_DATA) return { ...payload, id, dataLabel: "Hoje" };
    const { data } = await api.put(`/avisos/${id}`, {
      ...payload,
      turmaId: payload.turmaId ?? null,
    });
    return toAviso(exigirItem<AvisoRaw>(data, "atualizar o aviso"));
  },

  async remove(id: string): Promise<void> {
    if (IS_DEV_DATA) return;
    await api.delete(`/avisos/${id}`);
  },
};
