export const ROLE_LABEL = {
  admin: "Administração",
  coordenacao: "Coordenação",
  professor: "Professor(a)",
  responsavel: "Responsável",
} as const;

export type Role = keyof typeof ROLE_LABEL;

export const ROLES = Object.keys(ROLE_LABEL) as Role[];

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
