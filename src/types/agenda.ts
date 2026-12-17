import type { AnexoComUrl } from "@/types/anexo";

export type AgendaTipo =
  | "alimentacao"
  | "sono"
  | "atividade"
  | "humor"
  | "higiene"
  | "medicacao"
  | "intercorrencia"
  | "observacao"
  | "tarefaCasa"
  | "presenca";

export interface AgendaEntry {
  tipo: AgendaTipo;
  title: string;
  text: string;
  /** Intercorrência/medicação/falta/tarefa não feita → destaque visual. */
  destaque?: boolean;
  /** Valor cru (ex.: código do humor/presença/tarefa), para quem renderiza escolher ícone. */
  value?: string;
}

export interface AgendaProfessor {
  nome: string;
  fotoUrl?: string;
}

export interface AgendaDia {
  criancaId: string;
  /** ISO date (YYYY-MM-DD). */
  data: string;
  dataLabel: string;
  entries: AgendaEntry[];
  professor?: AgendaProfessor;
  anexos?: AnexoComUrl[];
}

export interface HistoricoDia {
  data: string;
  dataLabel: string;
  humorLabel: string;
  /** Código cru do humor (feliz|tranquilo|neutro|choroso), pra escolher o ícone. */
  humorValue?: string;
  chips: string[];
  alerta?: string;
  observacoes?: string;
  anexos?: AnexoComUrl[];
}

/** Resumo de presença (AG2-09) num período — chip de frequência no histórico. */
export interface FrequenciaResumo {
  presente: number;
  falta: number;
  atrasado: number;
  total: number;
}
