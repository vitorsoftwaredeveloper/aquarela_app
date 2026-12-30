/** Modelo completo da criança — espelha a coleção `criancas` (docs/04 §3). */

import { hojeISO } from "@/utils/data";
import type { FotoUpload } from "@/utils/imagem";

export interface ResponsavelVinculo {
  usuarioId?: string;
  nome: string;
  cpf: string;
  parentesco: string;
  telefone: string;
  email?: string;
  podeRetirar: boolean;
}

export interface MedicacaoContinua {
  nome: string;
  dose: string;
  horario: string;
  observacao?: string;
}

export interface SaudeCrianca {
  alergias: string[];
  restricoesAlimentares: string[];
  medicacoesContinuas: MedicacaoContinua[];
  condicoesAtipicas?: string[];
  cuidadosEspeciais?: string;
  observacoes?: string;
}

export interface FinanceiroCrianca {
  /** Presente = valor veio de um plano fixo; ausente = acordo/valor personalizado. */
  planoId?: string;
  valorMensalidade: number;
  diaVencimento: number;
}

export interface CriancaCadastro {
  _id: string;
  nome: string;
  /** ISO date (YYYY-MM-DD). */
  dataNascimento: string;
  cpf: string;
  foto?: string;
  fotoUrl?: string;
  turmaId: string;
  turmaNome?: string;
  responsaveis: ResponsavelVinculo[];
  saude: SaudeCrianca;
  financeiro: FinanceiroCrianca;
  /** Imutável após a criação — não faz parte de nenhum payload de update. */
  consentimentoLgpd?: { aceito: boolean; aceitoEm: string };
  /** Separado do LGPD e revogável a qualquer momento (`PUT /criancas/{id}`). */
  consentimentoImagem?: { aceito: boolean; aceitoEm: string };
}

export type NovaCriancaPayload = Omit<
  CriancaCadastro,
  | "_id"
  | "turmaNome"
  | "foto"
  | "fotoUrl"
  | "consentimentoLgpd"
  | "consentimentoImagem"
> & {
  foto?: FotoUpload;
  consentimentoLgpd: boolean;
  consentimentoImagem?: boolean;
};

/**
 * `cpf` é imutável e `turmaId` só muda via `moverTurma` (PATCH dedicado) —
 * o backend rejeita a requisição inteira (`additionalProperties:false`) se
 * qualquer um dos dois vier no corpo do PUT. Retorna a criança +
 * `acessosResponsaveis` (senhas temporárias de responsáveis novos que o
 * admin acabou de adicionar — vazio se ninguém novo entrou).
 */
export type EdicaoCrianca = Partial<
  Omit<NovaCriancaPayload, "cpf" | "turmaId" | "consentimentoLgpd">
>;

/** Acesso de responsável criado junto com a criança (senha entregue 1x). */
export interface AcessoResponsavel {
  nome: string;
  email: string;
  senhaTemporaria: string;
}

/** Retorno do create: a criança + acessos de responsável recém-criados. */
export interface CriancaComAcessos {
  crianca: CriancaCadastro;
  acessosResponsaveis: AcessoResponsavel[];
}

export const PARENTESCOS = [
  "Mãe",
  "Pai",
  "Avó",
  "Avô",
  "Tia",
  "Tio",
  "Responsável legal",
  "Outro",
];

/** ISO date (YYYY-MM-DD). */
export const ehAniversarioHoje = (dataNascimento: string): boolean =>
  !!dataNascimento && dataNascimento.slice(5, 10) === hojeISO().slice(5);

export const textoIdade = (idade: number): string =>
  `${idade} ${idade === 1 ? "ano" : "anos"}`;

export function idadeEmAnos(dataNascimento: string): number | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(dataNascimento ?? "");
  if (!partes) return null;
  const [, ano, mes, dia] = partes.map(Number);
  const [anoHoje, mesHoje, diaHoje] = hojeISO().split("-").map(Number);
  const jaFezAniversario = mesHoje > mes || (mesHoje === mes && diaHoje >= dia);
  return anoHoje - ano - (jaFezAniversario ? 0 : 1);
}
