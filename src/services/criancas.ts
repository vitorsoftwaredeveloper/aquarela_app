import { IS_DEV_DATA } from "@/config/env";
import type { Crianca } from "@/types/crianca";
import type {
  CriancaCadastro,
  CriancaComAcessos,
  EdicaoCrianca,
  NovaCriancaPayload,
} from "@/types/criancaCadastro";
import { urlDaFoto } from "@/utils/imagem";
import { api } from "./api";
import { devCriancas, devCriancasCadastro } from "./devData";
import { exigirItem, unwrapList } from "./unwrap";

const devCadastro = (id: string) =>
  devCriancasCadastro.find((crianca) => crianca._id === id);

function devGravar(
  base: CriancaCadastro | { _id: string },
  payload: EdicaoCrianca | NovaCriancaPayload,
): CriancaComAcessos {
  const { foto, consentimentoImagem, ...campos } = payload;
  return {
    crianca: {
      ...base,
      ...campos,
      ...(foto && { fotoUrl: urlDaFoto(foto) }),
      ...(consentimentoImagem !== undefined && {
        consentimentoImagem: {
          aceito: consentimentoImagem,
          aceitoEm: new Date().toISOString(),
        },
      }),
    } as CriancaCadastro,
    acessosResponsaveis: [],
  };
}

export const CriancasService = {
  async listMy(): Promise<Crianca[]> {
    if (IS_DEV_DATA) return devCriancas;
    const { data } = await api.get("/criancas");
    return unwrapList<Crianca>(data);
  },

  async listCadastros(): Promise<CriancaCadastro[]> {
    if (IS_DEV_DATA) return devCriancasCadastro;
    const { data } = await api.get("/criancas");
    return unwrapList<CriancaCadastro>(data);
  },

  async getById(id: string): Promise<Crianca> {
    const dev = IS_DEV_DATA && devCriancas.find((c) => c._id === id);
    if (dev) return dev;
    const { data } = await api.get(`/criancas/${id}`);
    return exigirItem<Crianca>(data, "carregar a criança");
  },

  async getCadastro(id: string): Promise<CriancaCadastro> {
    const dev = IS_DEV_DATA && devCadastro(id);
    if (dev) return dev;
    const { data } = await api.get(`/criancas/${id}`);
    return exigirItem<CriancaCadastro>(data, "carregar o cadastro da criança");
  },

  async create(payload: NovaCriancaPayload): Promise<CriancaComAcessos> {
    if (IS_DEV_DATA) return devGravar({ _id: `dev-${Date.now()}` }, payload);
    const { data } = await api.post("/criancas", payload);
    return exigirItem<CriancaComAcessos>(data, "cadastrar a criança");
  },

  async update(id: string, payload: EdicaoCrianca): Promise<CriancaComAcessos> {
    if (IS_DEV_DATA) return devGravar(devCadastro(id) ?? { _id: id }, payload);
    const { data } = await api.put(`/criancas/${id}`, payload);
    return exigirItem<CriancaComAcessos>(data, "salvar a criança");
  },

  async moverTurma(id: string, turmaId: string): Promise<void> {
    if (IS_DEV_DATA) return;
    await api.patch(`/criancas/${id}/turma`, { turmaId });
  },

  async removerFoto(id: string): Promise<void> {
    if (IS_DEV_DATA) return;
    await api.delete(`/criancas/${id}/foto`);
  },

  /** Remoção DEFINITIVA em cadeia: apaga agenda, mensalidades e pagamentos da criança. */
  async remove(id: string): Promise<void> {
    await api.delete(`/criancas/${id}`);
  },
};
