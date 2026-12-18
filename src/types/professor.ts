import type { FotoUpload } from "@/utils/imagem";

/** Professor(a) — entidade do backend, vinculada a um usuário e a turmas. */
export interface Professor {
  _id: string;
  nome: string;
  email: string;
  telefone?: string;
  cpf?: string;
  formacao?: string | null;
  usuarioId?: string;
  turmas?: { _id: string; nome: string }[];
  criadoEm?: string;
  fotoUrl?: string | null;
}

/** Payload de criação. Backend cria o usuário (papel=professor) junto — sem usuarioId. */
export interface NovoProfessor {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  formacao?: string | null;
  foto?: FotoUpload;
}

/** Retorno do create: professor + senha temporária do usuário criado junto (mostrar UMA vez). */
export interface ProfessorCriado extends Professor {
  senhaTemporaria: string;
}

/** Campos editáveis. Backend (updateProfessor) NÃO aceita usuarioId nem cpf. */
export type EditProfessor = Partial<Omit<NovoProfessor, "cpf">>;
