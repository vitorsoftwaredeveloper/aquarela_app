import {
  INTERCORRENCIA_TIPO,
  REFEICAO_CODIGO,
  REFEICAO_LABEL,
  type Aceitacao,
  type AgendaRegistroPayload,
} from "@/types/professorAgenda";
import type { AnexoReferencia } from "@/types/anexo";
import { agoraHHMM, hojeISO } from "@/utils/data";

export interface FormularioDaAgenda {
  presenca: string | null;
  horaChegada: string;
  justificativa: string;
  refeicoes: string[];
  aceitacao: Partial<Record<string, Aceitacao>>;
  sonecas: { inicio: string; fim: string }[];
  fraldas: number;
  atividades: string[];
  tarefa: string | null;
  tarefaObservacao: string;
  humor: string | null;
  intercorrencias: string[];
  horaDasIntercorrencias: Record<string, string>;
  observacoes: string;
  anexos: AnexoReferencia[];
}

export function abrirFormulario(
  agenda: AgendaRegistroPayload | null,
): FormularioDaAgenda {
  const alimentacao = (agenda?.alimentacao ?? []).map((item) => ({
    refeicao: REFEICAO_LABEL[item.refeicao] ?? item.refeicao,
    aceitacao: item.aceitacao,
  }));
  return {
    presenca: agenda?.presenca?.status ?? null,
    horaChegada: agenda?.presenca?.horaChegada ?? "",
    justificativa: agenda?.presenca?.justificativa ?? "",
    refeicoes: alimentacao.map((item) => item.refeicao),
    aceitacao: Object.fromEntries(
      alimentacao.map((item) => [item.refeicao, item.aceitacao]),
    ),
    sonecas: agenda?.sono ?? [],
    fraldas: agenda?.higiene?.fraldas ?? 0,
    atividades: agenda?.atividades ?? [],
    tarefa: agenda?.tarefaCasa?.status ?? null,
    tarefaObservacao: agenda?.tarefaCasa?.observacao ?? "",
    humor: agenda?.humor ?? null,
    intercorrencias: (agenda?.intercorrencias ?? []).map((i) => i.descricao),
    horaDasIntercorrencias: Object.fromEntries(
      (agenda?.intercorrencias ?? []).map((i) => [i.descricao, i.hora]),
    ),
    observacoes: agenda?.observacoes ?? "",
    anexos: (agenda?.anexos ?? []).map(
      ({ key, nome, contentType, tamanho }) => ({
        key,
        nome,
        contentType,
        tamanho,
      }),
    ),
  };
}

export function montarRegistro(
  criancaId: string,
  form: FormularioDaAgenda,
): AgendaRegistroPayload {
  const alimentacao = form.refeicoes.flatMap((refeicao) => {
    const aceitacao = form.aceitacao[refeicao];
    return aceitacao
      ? [{ refeicao: REFEICAO_CODIGO[refeicao as RotuloDeRefeicao], aceitacao }]
      : [];
  });
  return {
    criancaId,
    data: hojeISO(),
    alimentacao: preenchida(alimentacao),
    sono: preenchida(form.sonecas),
    atividades: preenchida(form.atividades),
    humor: form.humor ?? undefined,
    higiene: form.fraldas > 0 ? { fraldas: form.fraldas } : undefined,
    intercorrencias: preenchida(
      form.intercorrencias.map((descricao) => ({
        tipo: INTERCORRENCIA_TIPO[descricao],
        descricao,
        hora: form.horaDasIntercorrencias[descricao] ?? agoraHHMM(),
      })),
    ),
    observacoes: form.observacoes.trim() || undefined,
    tarefaCasa: form.tarefa
      ? {
          status: form.tarefa,
          observacao: form.tarefaObservacao.trim() || undefined,
        }
      : undefined,
    presenca: form.presenca
      ? {
          status: form.presenca,
          horaChegada:
            form.presenca === "atrasado" ? form.horaChegada : undefined,
          justificativa:
            form.presenca === "falta"
              ? form.justificativa.trim() || undefined
              : undefined,
        }
      : undefined,
    anexos: preenchida(form.anexos),
  };
}

export function temInformacao(registro: AgendaRegistroPayload): boolean {
  return Object.entries(registro).some(
    ([campo, valor]) =>
      campo !== "criancaId" && campo !== "data" && valor !== undefined,
  );
}

export function refeicoesSemAceitacao(form: FormularioDaAgenda): string[] {
  return form.refeicoes.filter((refeicao) => !form.aceitacao[refeicao]);
}

export function faltaHoraDeChegada(form: FormularioDaAgenda): boolean {
  return form.presenca === "atrasado" && !form.horaChegada.trim();
}

type RotuloDeRefeicao = keyof typeof REFEICAO_CODIGO;

function preenchida<T>(lista: T[]): T[] | undefined {
  return lista.length ? lista : undefined;
}
