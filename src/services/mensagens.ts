import { api } from "./api";
import { IS_DEV_DATA } from "@/config/env";
import { exigirItem, unwrapList } from "./unwrap";
import type { AnexoComUrl, AnexoReferencia } from "@/types/anexo";
import type { Mensagem } from "@/types/mensagem";

type MensagemRaw = Omit<Mensagem, "id" | "status" | "anexos"> & {
  _id: string;
  anexos?: AnexoComUrl[];
};

const toMensagem = ({ _id, anexos, ...campos }: MensagemRaw): Mensagem => ({
  ...campos,
  id: _id,
  anexos: anexos ?? [],
  status: "enviada",
});

export const MensagensService = {
  async listar(
    criancaId: string,
    antesDe?: string,
    desde?: string,
  ): Promise<Mensagem[]> {
    if (IS_DEV_DATA) return [];
    const { data } = await api.get("/mensagens", {
      params: { criancaId, antesDe, desde },
    });
    return unwrapList<MensagemRaw>(data).map(toMensagem);
  },

  async enviar(
    criancaId: string,
    corpo: string,
    anexos?: AnexoReferencia[],
  ): Promise<Mensagem> {
    const { data } = await api.post("/mensagens", { criancaId, corpo, anexos });
    return toMensagem(exigirItem<MensagemRaw>(data, "enviar o recado"));
  },

  async remover(id: string): Promise<void> {
    await api.delete(`/mensagens/${id}`);
  },
};
