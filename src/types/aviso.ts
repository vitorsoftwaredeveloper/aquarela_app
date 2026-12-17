/** Aviso/recado do mural — visível para todos os responsáveis ou só p/ uma turma. */
export interface Aviso {
  id: string;
  titulo: string;
  corpo: string;
  /** Ausente = visível para todos; presente = só a turma alvo. */
  turmaId?: string;
  dataLabel: string;
}

export type NovoAviso = Pick<Aviso, "titulo" | "corpo" | "turmaId">;
