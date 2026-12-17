import { IS_DEV_DATA } from "@/config/env";
import type { AgendaDia, FrequenciaResumo, HistoricoDia } from "@/types/agenda";
import { diasAtrasISO, hojeISO } from "@/utils/data";
import { buscarAgenda } from "./agendaApi";
import {
  rotuloDoDia,
  toEntries,
  toHistoricoDia,
  type AgendaRaw,
} from "./agendaTraducao";
import { api } from "./api";
import {
  devAgendaByChild,
  devFrequenciaByChild,
  devHistoricoByChild,
} from "./devData";
import { unwrapItem, unwrapList } from "./unwrap";

const DIAS_DE_FREQUENCIA = 30;

const SEM_FREQUENCIA: FrequenciaResumo = {
  presente: 0,
  falta: 0,
  atrasado: 0,
  total: 0,
};

export const AgendaService = {
  async getDia(criancaId: string): Promise<AgendaDia> {
    if (IS_DEV_DATA && devAgendaByChild[criancaId]) {
      return devAgendaByChild[criancaId];
    }
    const hoje = hojeISO();
    const raw = await buscarAgenda<AgendaRaw>(criancaId, hoje);
    const dia = raw?.data ?? hoje;
    return {
      criancaId,
      data: dia.slice(0, 10),
      dataLabel: rotuloDoDia(dia),
      entries: raw ? toEntries(raw) : [],
      professor: raw?.professor && {
        nome: raw.professor.nome,
        fotoUrl: raw.professor.fotoUrl,
      },
      anexos: raw?.anexos,
    };
  },

  async getHistorico(criancaId: string): Promise<HistoricoDia[]> {
    if (IS_DEV_DATA) return devHistoricoByChild[criancaId] ?? [];
    const { data } = await api.get("/agenda/historico", {
      params: { criancaId },
    });
    return unwrapList<AgendaRaw>(data).map(toHistoricoDia);
  },

  async getFrequencia(criancaId: string): Promise<FrequenciaResumo> {
    if (IS_DEV_DATA) return devFrequenciaByChild[criancaId] ?? SEM_FREQUENCIA;
    const { data } = await api.get("/agenda/frequencia", {
      params: {
        criancaId,
        de: diasAtrasISO(DIAS_DE_FREQUENCIA),
        ate: hojeISO(),
      },
    });
    return { ...SEM_FREQUENCIA, ...unwrapItem<FrequenciaResumo>(data) };
  },
};
