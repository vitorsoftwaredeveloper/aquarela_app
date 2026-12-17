import { hojeISO } from "@/utils/data";
import {
  ACEITACAO_OPTS,
  HUMORES,
  INTERCORRENCIA_TIPO,
  PRESENCAS,
  REFEICAO_LABEL,
  TAREFAS_CASA,
} from "@/types/professorAgenda";
import type { AgendaEntry, HistoricoDia } from "@/types/agenda";
import type { AnexoComUrl } from "@/types/anexo";

/** Documento cru devolvido por GET /agenda e GET /agenda/historico (docs §6) — mesma forma do POST. */
export interface AgendaRaw {
  data: string;
  alimentacao?: { refeicao: string; aceitacao: string; obs?: string }[];
  sono?: { inicio: string; fim: string }[];
  atividades?: string[];
  humor?: string;
  higiene?: { fraldas?: number; obs?: string };
  medicacoesAdministradas?: {
    nome: string;
    dose: string;
    hora: string;
    aplicadaPor: string;
  }[];
  intercorrencias?: { tipo: string; descricao: string; hora: string }[];
  observacoes?: string;
  tarefaCasa?: { status: string; observacao?: string };
  presenca?: { status: string; horaChegada?: string; justificativa?: string };
  anexos?: AnexoComUrl[];
  professor?: { _id: string; nome: string; fotoUrl?: string };
}

const INTERCORRENCIA_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(INTERCORRENCIA_TIPO).map(([label, code]) => [code, label]),
);

const rotulos = (
  opcoes: { value: string; label: string }[],
): ((codigo: string) => string) => {
  const porCodigo = new Map(opcoes.map((o) => [o.value, o.label]));
  return (codigo) => porCodigo.get(codigo) ?? codigo;
};

const rotuloAceitacao = rotulos(ACEITACAO_OPTS);
const rotuloHumor = rotulos(HUMORES);
const rotuloTarefa = rotulos(TAREFAS_CASA);
const rotuloPresenca = rotulos(PRESENCAS);
const rotuloRefeicao = (codigo: string) => REFEICAO_LABEL[codigo] ?? codigo;

const comDetalhe = (texto: string, detalhe?: string): string =>
  [texto, detalhe].filter(Boolean).join(" — ");

/** "Hoje" para a data corrente; senão DD/MM. `iso` pode vir com hora (Date serializado). */
export function rotuloDoDia(iso: string): string {
  const dataOnly = iso.slice(0, 10);
  if (dataOnly === hojeISO()) return "Hoje";
  const [, mes, dia] = dataOnly.split("-");
  return `${dia}/${mes}`;
}

export function toEntries(raw: AgendaRaw): AgendaEntry[] {
  const entries: AgendaEntry[] = [];

  for (const item of raw.alimentacao ?? []) {
    entries.push({
      tipo: "alimentacao",
      title: rotuloRefeicao(item.refeicao),
      text: comDetalhe(rotuloAceitacao(item.aceitacao), item.obs),
    });
  }

  for (const item of raw.sono ?? []) {
    entries.push({
      tipo: "sono",
      title: "Soneca",
      text: `${item.inicio} às ${item.fim}`,
    });
  }

  if (raw.atividades && raw.atividades.length > 0) {
    entries.push({
      tipo: "atividade",
      title: "Atividades",
      text: raw.atividades.join(", "),
    });
  }

  if (raw.humor) {
    entries.push({
      tipo: "humor",
      title: "Humor",
      text: rotuloHumor(raw.humor),
      value: raw.humor,
    });
  }

  if (raw.tarefaCasa) {
    entries.push({
      tipo: "tarefaCasa",
      title: "Tarefa de casa",
      text: comDetalhe(
        rotuloTarefa(raw.tarefaCasa.status),
        raw.tarefaCasa.observacao,
      ),
      value: raw.tarefaCasa.status,
      destaque: raw.tarefaCasa.status === "nao_feito",
    });
  }

  if (raw.presenca) {
    const detalhe =
      raw.presenca.status === "atrasado"
        ? `chegou às ${raw.presenca.horaChegada}`
        : raw.presenca.justificativa;
    entries.push({
      tipo: "presenca",
      title: "Presença",
      text: comDetalhe(rotuloPresenca(raw.presenca.status), detalhe),
      value: raw.presenca.status,
      destaque: raw.presenca.status !== "presente",
    });
  }

  const fraldas = raw.higiene?.fraldas ?? 0;
  if (fraldas > 0) {
    entries.push({
      tipo: "higiene",
      title: "Higiene",
      text: comDetalhe(
        `${fraldas} troca${fraldas === 1 ? "" : "s"} de fralda`,
        raw.higiene?.obs,
      ),
    });
  }

  for (const med of raw.medicacoesAdministradas ?? []) {
    entries.push({
      tipo: "medicacao",
      title: med.nome,
      text: `${med.dose} · ${med.hora}`,
      destaque: true,
    });
  }

  for (const inc of raw.intercorrencias ?? []) {
    entries.push({
      tipo: "intercorrencia",
      title:
        inc.descricao || INTERCORRENCIA_LABEL[inc.tipo] || "Intercorrência",
      text: "Percebido durante o período no berçário",
      destaque: true,
    });
  }

  if (raw.observacoes) {
    entries.push({
      tipo: "observacao",
      title: "Observações",
      text: raw.observacoes,
    });
  }

  return entries;
}

export function toHistoricoDia(raw: AgendaRaw): HistoricoDia {
  const chips: string[] = [];
  for (const item of raw.alimentacao ?? []) {
    chips.push(
      `${rotuloRefeicao(item.refeicao)}: ${rotuloAceitacao(item.aceitacao)}`,
    );
  }
  for (const item of raw.sono ?? []) {
    chips.push(`Soneca ${item.inicio}–${item.fim}`);
  }
  for (const a of raw.atividades ?? []) chips.push(a);
  const fraldas = raw.higiene?.fraldas ?? 0;
  if (fraldas > 0) chips.push(`${fraldas} fralda${fraldas === 1 ? "" : "s"}`);
  if (raw.presenca && raw.presenca.status !== "presente") {
    chips.push(rotuloPresenca(raw.presenca.status));
  }
  if (raw.tarefaCasa && raw.tarefaCasa.status !== "feito") {
    chips.push(`Tarefa: ${rotuloTarefa(raw.tarefaCasa.status)}`);
  }

  const alerta =
    (raw.intercorrencias ?? []).map((i) => i.descricao).join(", ") || undefined;

  return {
    data: raw.data.slice(0, 10),
    dataLabel: rotuloDoDia(raw.data),
    humorLabel: raw.humor ? rotuloHumor(raw.humor) : "—",
    humorValue: raw.humor,
    chips,
    alerta,
    observacoes: raw.observacoes,
    anexos: raw.anexos,
  };
}
