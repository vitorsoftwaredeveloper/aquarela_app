import type { AnexoComUrl } from "@/types/anexo";

export interface Mensagem {
  id: string;
  criancaId: string;
  autorId: string;
  autorNome: string;
  autorPapel: "professor" | "responsavel";
  corpo: string;
  anexos: AnexoComUrl[];
  createdAt: string;
  status: "enviando" | "enviada";
}
