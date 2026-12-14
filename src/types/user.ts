/** Papéis do sistema (grupos do Cognito). A criança NÃO é usuária. */
export type Role = "admin" | "coordenacao" | "professor" | "responsavel";

export const PAPEIS_GESTAO: Role[] = ["admin", "coordenacao"];

export const podeVerFinanceiro = (role: Role | null | undefined): boolean =>
  role === "admin";

export interface AppUser {
  /** `sub` do Cognito. */
  id: string;
  usuarioId?: string;
  email: string;
  name?: string;
  role: Role | null;
  /** `_id` do cadastro em `professores` vinculado (só role=professor). */
  professorId?: string;
}

/** Home padrão por papel — usada nos guards de rota. */
export const HOME_BY_ROLE: Record<Role, string> = {
  admin: "/admin/dashboard",
  coordenacao: "/admin/dashboard",
  professor: "/professor/turmas",
  responsavel: "/inicio",
};
