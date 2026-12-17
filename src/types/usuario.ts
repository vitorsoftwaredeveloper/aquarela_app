import type { Role } from "./user";

/** Usuário do sistema (admin/professor/responsavel) — entidade do backend. */
export interface Usuario {
  _id: string;
  nome: string;
  email: string;
  telefone?: string;
  papel: Role;
  cognitoSub?: string;
  criadoEm?: string;
}

export interface NovoUsuario {
  nome: string;
  email: string;
  telefone?: string;
  papel: Role;
}

/** Retorno do create: usuário + senha temporária (entregue UMA vez ao admin). */
export interface UsuarioCriado extends Usuario {
  senhaTemporaria: string;
}

export interface EditUsuario {
  nome: string;
  telefone?: string;
  papel: Role;
}

export type ContextoEmail = "professor" | "usuario" | "responsavel";

type StatusEmail = "LIVRE" | "RESPONSAVEL_EXISTENTE" | "EM_USO";

export interface VerificacaoEmail {
  status: StatusEmail;
  papel?: Role;
  nome?: string;
}
