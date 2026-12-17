import { api } from "./api";
import { IS_DEV_DATA } from "@/config/env";
import { devCriancas } from "./devData";
import { buscarAgenda } from "./agendaApi";
import { exigirItem, unwrapList } from "./unwrap";
import { hojeISO } from "@/utils/data";
import type {
  AgendaRegistroPayload,
  AlunoTurma,
  TurmaProfessor,
} from "@/types/professorAgenda";

/** Documento devolvido por `GET /agenda` — mesma forma do POST/PUT + `_id` (docs §"Agenda diária"). */
interface AgendaDoDia extends AgendaRegistroPayload {
  _id: string;
  /** Preenchido por `POST /agenda/{id}/enviar` (docs §"Notificações push"). */
  enviadaEm?: string;
  ultimoEnvioEm?: string;
  enviosCount?: number;
  notificado?: boolean;
  motivo?: "DEBOUNCE";
}

/**
 * Sessão de preview (`IS_DEV_DATA`) apenas: como `devCriancas` é uma fixture
 * estática, sem isto o card volta a "Pendente" ao voltar pra lista mesmo
 * depois de salvar — nada persiste entre chamadas de `listAlunos`.
 */
const devAgendasRegistradasHoje = new Set<string>();
/** Guarda o último payload salvo em dev, para a tela de edição pré-preencher. */
const devAgendaPorCrianca = new Map<string, AgendaRegistroPayload>();
/** Guarda `enviadaEm` por agenda em dev, pra tela de agenda refletir o estado "Enviada". */
const devEnviadaEmPorAgenda = new Map<string, string>();
/** Guarda quais crianças já tiveram a agenda de hoje enviada, pra `listAlunos` refletir. */
const devAgendasEnviadasHoje = new Set<string>();

/** Turmas/alunos do professor logado + registro da agenda diária. */
export const ProfessorService = {
  /** O backend filtra pelas turmas do professor autenticado. */
  async listMinhasTurmas(): Promise<TurmaProfessor[]> {
    if (IS_DEV_DATA) {
      return [
        {
          _id: "t-girassol",
          nome: "Girassol",
          periodo: "Integral",
          totalCriancas: 2,
          agendasPendentes: 1,
        },
        {
          _id: "t-sol",
          nome: "Sol",
          periodo: "Meio período",
          totalCriancas: 1,
          agendasPendentes: 0,
        },
      ];
    }
    const { data } = await api.get("/turmas");
    return unwrapList<TurmaProfessor>(data);
  },

  async listAlunos(turmaId: string): Promise<AlunoTurma[]> {
    if (IS_DEV_DATA) {
      return devCriancas.map((c, i) => ({
        ...c,
        agendaRegistrada: i > 0 || devAgendasRegistradasHoje.has(c._id),
        agendaEnviada: devAgendasEnviadasHoje.has(c._id),
      }));
    }
    const { data } = await api.get(`/turmas/${turmaId}/criancas`);
    // Backend (docs/03-Backend §"Turmas") manda `agendaRegistradaHoje`/
    // `agendaEnviadaHoje`, não `agendaRegistrada`/`agendaEnviada` — sem este
    // remapeamento o card fica preso em "Pendente" mesmo com a agenda salva
    // e enviada (campos sempre undefined).
    const raw = unwrapList<
      AlunoTurma & {
        agendaRegistradaHoje?: boolean;
        agendaEnviadaHoje?: boolean;
      }
    >(data);
    return raw.map(({ agendaRegistradaHoje, agendaEnviadaHoje, ...c }) => ({
      ...c,
      agendaRegistrada: agendaRegistradaHoje ?? false,
      agendaEnviada: agendaEnviadaHoje ?? false,
    }));
  },

  /**
   * Registro do dia já existente, se houver (para pré-preencher o form de
   * edição). Sem registro no dia a API responde `404` — não é erro de
   * verdade, só significa "ainda não registrada".
   */
  async getAgendaDoDia(criancaId: string): Promise<AgendaDoDia | null> {
    if (IS_DEV_DATA) {
      const payload = devAgendaPorCrianca.get(criancaId);
      const agendaId = `dev-${criancaId}`;
      return payload
        ? {
            ...payload,
            _id: agendaId,
            enviadaEm: devEnviadaEmPorAgenda.get(agendaId),
          }
        : null;
    }
    return buscarAgenda<AgendaDoDia>(criancaId, hojeISO());
  },

  async salvarAgenda(payload: AgendaRegistroPayload): Promise<AgendaDoDia> {
    if (IS_DEV_DATA) {
      devAgendasRegistradasHoje.add(payload.criancaId);
      devAgendaPorCrianca.set(payload.criancaId, payload);
      return { ...payload, _id: `dev-${payload.criancaId}` };
    }
    const { data } = await api.post("/agenda", payload);
    return exigirItem<AgendaDoDia>(data, "salvar a agenda");
  },

  async atualizarAgenda(
    id: string,
    payload: AgendaRegistroPayload,
  ): Promise<void> {
    if (IS_DEV_DATA) {
      devAgendasRegistradasHoje.add(payload.criancaId);
      devAgendaPorCrianca.set(payload.criancaId, payload);
      return;
    }
    // `PUT /agenda/{id}` já identifica criança+data pela URL — o schema do
    // backend rejeita `criancaId`/`data` no corpo com 400 additionalProperties.
    const { criancaId: _criancaId, data: _data, ...campos } = payload;
    await api.put(`/agenda/${id}`, campos);
  },

  async removerAgenda(id: string, criancaId: string): Promise<void> {
    if (IS_DEV_DATA) {
      devAgendasRegistradasHoje.delete(criancaId);
      devAgendaPorCrianca.delete(criancaId);
      devEnviadaEmPorAgenda.delete(id);
      devAgendasEnviadasHoje.delete(criancaId);
      return;
    }
    await api.delete(`/agenda/${id}`);
  },

  /** Gatilho "Enviar para os pais" — dispara a notificação push (docs §"Notificações push"). */
  async enviarAgenda(id: string): Promise<AgendaDoDia> {
    if (IS_DEV_DATA) {
      const enviadaEm = new Date().toISOString();
      devEnviadaEmPorAgenda.set(id, enviadaEm);
      const criancaId = id.replace(/^dev-/, "");
      devAgendasEnviadasHoje.add(criancaId);
      const payload = devAgendaPorCrianca.get(criancaId);
      return {
        ...(payload as AgendaRegistroPayload),
        _id: id,
        enviadaEm,
        notificado: true,
      };
    }
    const { data } = await api.post(`/agenda/${id}/enviar`);
    return exigirItem<AgendaDoDia>(data, "enviar a agenda");
  },
};
