import { IS_DEV_DATA } from "@/config/env";
import type { Despesa, NovaDespesa } from "@/types/financeiroAdmin";
import { api } from "./api";
import { devDespesas } from "./devData";
import { exigirItem, unwrapList } from "./unwrap";

export const DespesasService = {
  async list(): Promise<Despesa[]> {
    if (IS_DEV_DATA) return devDespesas;
    const { data } = await api.get("/despesas");
    return unwrapList<Despesa>(data);
  },

  async create(payload: NovaDespesa): Promise<Despesa> {
    if (IS_DEV_DATA) return { ...payload, _id: `dev-${Date.now()}` };
    const { data } = await api.post("/despesas", payload);
    return exigirItem<Despesa>(data, "lançar a despesa");
  },

  async update(id: string, payload: NovaDespesa): Promise<Despesa> {
    if (IS_DEV_DATA) return { ...payload, _id: id };
    const { data } = await api.put(`/despesas/${id}`, payload);
    return exigirItem<Despesa>(data, "salvar a despesa");
  },

  async remove(id: string): Promise<void> {
    if (IS_DEV_DATA) return;
    await api.delete(`/despesas/${id}`);
  },
};
