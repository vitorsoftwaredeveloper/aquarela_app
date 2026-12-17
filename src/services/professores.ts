import { IS_DEV_DATA } from "@/config/env";
import { urlDaFoto } from "@/utils/imagem";
import { api } from "./api";
import { exigirItem, unwrapList } from "./unwrap";
import type {
  EditProfessor,
  NovoProfessor,
  Professor,
  ProfessorCriado,
} from "@/types/professor";

let devMeuCadastro: Professor = {
  _id: "dev-professor",
  usuarioId: "dev-professor-usuario",
  nome: "Demo Professor",
  email: "professor@aquarela.dev",
  telefone: "11999999999",
  formacao: "Pedagogia",
};

export const ProfessoresService = {
  async list(): Promise<Professor[]> {
    const { data } = await api.get("/professores");
    return unwrapList<Professor>(data);
  },

  async getById(id: string): Promise<Professor> {
    if (IS_DEV_DATA) return { ...devMeuCadastro };
    const { data } = await api.get(`/professores/${id}`);
    return exigirItem<Professor>(data, "carregar o professor");
  },

  /** Cria o usuário (papel=professor) e o professor juntos. Retorna `senhaTemporaria` (mostrar UMA vez). */
  async create(payload: NovoProfessor): Promise<ProfessorCriado> {
    const { data } = await api.post("/professores", payload);
    return exigirItem<ProfessorCriado>(data, "criar o professor");
  },

  async update(id: string, payload: EditProfessor): Promise<Professor> {
    if (IS_DEV_DATA) {
      const { foto, ...campos } = payload;
      devMeuCadastro = {
        ...devMeuCadastro,
        ...campos,
        ...(foto && { fotoUrl: urlDaFoto(foto) }),
      };
      return { ...devMeuCadastro };
    }
    const { data } = await api.put(`/professores/${id}`, payload);
    return exigirItem<Professor>(data, "salvar o professor");
  },

  /** Soft delete. Backend bloqueia (409) se houver turma vinculada. */
  async remove(id: string): Promise<void> {
    await api.delete(`/professores/${id}`);
  },

  async removerFoto(id: string): Promise<void> {
    await api.delete(`/professores/${id}/foto`);
  },
};
