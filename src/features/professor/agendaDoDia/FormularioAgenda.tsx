"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Baby,
  Bell,
  BookOpen,
  CalendarCheck,
  Check,
  FileText,
  Minus,
  Palette,
  Paperclip,
  Plus,
  Smile,
  Thermometer,
  Trash2,
  Utensils,
} from "lucide-react";
import { ConfirmarAcao, UploadAnexo } from "@/components";
import { useAcao } from "@/hooks/useAcao";
import { ProfessorService } from "@/services/professorService";
import {
  ACEITACAO_OPTS,
  ATIVIDADES,
  HUMORES,
  INTERCORRENCIAS,
  PRESENCAS,
  REFEICOES,
  TAREFAS_CASA,
  type AgendaRegistroPayload,
} from "@/types/professorAgenda";
import { Chips } from "./Chips";
import {
  abrirFormulario,
  faltaHoraDeChegada,
  montarRegistro,
  refeicoesSemAceitacao,
  temInformacao,
  type FormularioDaAgenda,
} from "./formulario";
import { Detalhe, Secao } from "./Secao";
import { SecaoDeSono } from "./Sonecas";
import styles from "../professor.module.css";

function alternar<T>(lista: T[], item: T): T[] {
  return lista.includes(item)
    ? lista.filter((i) => i !== item)
    : [...lista, item];
}

export function FormularioAgenda({
  criancaId,
  nomeDaCrianca,
  agenda,
}: {
  criancaId: string;
  nomeDaCrianca?: string;
  agenda: (AgendaRegistroPayload & { _id: string }) | null;
}) {
  const router = useRouter();
  const [agendaId, setAgendaId] = useState(agenda?._id);
  const [form, setForm] = useState(() => abrirFormulario(agenda));
  const [saved, setSaved] = useState(false);
  const [removendo, setRemovendo] = useState(false);
  const gravacao = useAcao();
  const [anexosPendentes, setAnexosPendentes] = useState(0);

  const semHora = faltaHoraDeChegada(form);
  const semAceitacao = refeicoesSemAceitacao(form);
  const preenchida = temInformacao(montarRegistro(criancaId, form));

  function mudar(campos: Partial<FormularioDaAgenda>) {
    setForm((atual) => ({ ...atual, ...campos }));
  }

  function escolher(campo: "presenca" | "tarefa" | "humor", valor: string) {
    mudar({ [campo]: form[campo] === valor ? null : valor });
  }

  async function salvar() {
    const registro = montarRegistro(criancaId, form);
    let id = agendaId;
    if (id) {
      await ProfessorService.atualizarAgenda(id, registro);
    } else {
      id = (await ProfessorService.salvarAgenda(registro))._id;
      setAgendaId(id);
    }
    ProfessorService.enviarAgenda(id).catch(() => {});
    setSaved(true);
    setTimeout(() => router.back(), 700);
  }

  return (
    <div className={`${styles.form} ${styles.agendaForm}`}>
      <div className={styles.agendaCols}>
        <div className={styles.agendaCol}>
          <Secao icone={CalendarCheck} titulo="Presença">
            <Chips
              opcoes={PRESENCAS}
              marcados={[form.presenca]}
              onToggle={(valor) => escolher("presenca", valor)}
            />
            {form.presenca === "atrasado" && (
              <Detalhe rotulo="Hora de chegada">
                <input
                  type="time"
                  className={styles.timeInput}
                  value={form.horaChegada}
                  onChange={(e) => mudar({ horaChegada: e.target.value })}
                  aria-label="Hora de chegada"
                />
              </Detalhe>
            )}
            {form.presenca === "falta" && (
              <Detalhe rotulo="Justificativa (opcional)">
                <input
                  type="text"
                  className={styles.textInput}
                  placeholder="Ex.: consulta médica"
                  value={form.justificativa}
                  onChange={(e) => mudar({ justificativa: e.target.value })}
                />
              </Detalhe>
            )}
            {semHora && (
              <div className={styles.incidentAlert}>
                <AlertCircle size={15} /> Informe a hora de chegada para salvar.
              </div>
            )}
          </Secao>

          <Secao icone={Utensils} titulo="Alimentação">
            <Chips
              opcoes={REFEICOES}
              marcados={form.refeicoes}
              onToggle={(refeicao) =>
                mudar({
                  refeicoes: alternar(form.refeicoes, refeicao),
                  aceitacao: { ...form.aceitacao, [refeicao]: undefined },
                })
              }
            />
            {semAceitacao.length > 0 && (
              <div className={styles.incidentAlert}>
                <AlertCircle size={15} /> Marque a aceitação de{" "}
                {semAceitacao.join(", ")} para salvar.
              </div>
            )}
            {form.refeicoes.map((refeicao) => (
              <Detalhe key={refeicao} rotulo={`Aceitação · ${refeicao}`}>
                <Chips
                  opcoes={ACEITACAO_OPTS}
                  marcados={[form.aceitacao[refeicao]]}
                  onToggle={(valor) =>
                    mudar({
                      aceitacao: {
                        ...form.aceitacao,
                        [refeicao]:
                          form.aceitacao[refeicao] === valor
                            ? undefined
                            : valor,
                      },
                    })
                  }
                />
              </Detalhe>
            ))}
          </Secao>

          <SecaoDeSono
            sonecas={form.sonecas}
            onChange={(sonecas) => mudar({ sonecas })}
          />

          <section className={`${styles.card} ${styles.counterCard}`}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Baby size={17} className={styles.headIcon} />
              <div>
                <div className={styles.counterTitle}>Higiene</div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--text-dim)",
                    marginTop: 1,
                  }}
                >
                  Trocas de fralda
                </div>
              </div>
            </div>
            <div className={styles.counter}>
              <button
                type="button"
                className={styles.counterBtn}
                onClick={() =>
                  mudar({ fraldas: Math.max(0, form.fraldas - 1) })
                }
                aria-label="Menos uma troca"
              >
                <Minus size={17} />
              </button>
              <span className={styles.counterValue} aria-live="polite">
                {form.fraldas}
              </span>
              <button
                type="button"
                className={`${styles.counterBtn} ${styles.counterBtnPlus}`}
                onClick={() => mudar({ fraldas: form.fraldas + 1 })}
                aria-label="Mais uma troca"
              >
                <Plus size={17} />
              </button>
            </div>
          </section>
        </div>
        <div className={styles.agendaCol}>
          <Secao icone={Palette} titulo="Atividades" cor="verde">
            <Chips
              opcoes={ATIVIDADES}
              marcados={form.atividades}
              onToggle={(atividade) =>
                mudar({ atividades: alternar(form.atividades, atividade) })
              }
              cor="verde"
              soltos
            />
          </Secao>

          <Secao icone={BookOpen} titulo="Tarefa de casa" cor="verde">
            <Chips
              opcoes={TAREFAS_CASA}
              marcados={[form.tarefa]}
              onToggle={(valor) => escolher("tarefa", valor)}
              cor="verde"
            />
            {form.tarefa && (
              <Detalhe rotulo="Observação (opcional)">
                <input
                  type="text"
                  className={styles.textInput}
                  placeholder="Ex.: faltou só a última página"
                  value={form.tarefaObservacao}
                  onChange={(e) => mudar({ tarefaObservacao: e.target.value })}
                />
              </Detalhe>
            )}
          </Secao>

          <Secao icone={Smile} titulo="Humor" cor="verde">
            <div className={styles.chipRow}>
              {HUMORES.map((h) => (
                <button
                  key={h.value}
                  type="button"
                  aria-pressed={form.humor === h.value}
                  className={`${styles.moodBtn} ${form.humor === h.value ? styles.chipOnGreen : ""}`}
                  onClick={() => escolher("humor", h.value)}
                >
                  <h.icon size={20} className={styles.moodIcon} aria-hidden />
                  <span className={styles.moodLabel}>{h.label}</span>
                </button>
              ))}
            </div>
          </Secao>

          <Secao
            icone={Thermometer}
            titulo="Intercorrência"
            cor="vermelho"
            dica="Marque se algo aconteceu — o responsável é avisado."
          >
            <Chips
              opcoes={INTERCORRENCIAS}
              marcados={form.intercorrencias}
              onToggle={(ocorrido) =>
                mudar({
                  intercorrencias: alternar(form.intercorrencias, ocorrido),
                })
              }
              cor="vermelho"
              soltos
            />
            {form.intercorrencias.length > 0 && (
              <div className={styles.incidentAlert}>
                <Bell size={15} /> Um alerta será enviado ao responsável ao
                salvar.
              </div>
            )}
          </Secao>
        </div>
      </div>

      <div className={styles.agendaPair}>
        <Secao icone={FileText} titulo="Observações" cor="papel">
          <textarea
            className={styles.textarea}
            placeholder="Um recado carinhoso para a família…"
            value={form.observacoes}
            onChange={(e) => mudar({ observacoes: e.target.value })}
          />
        </Secao>
        <Secao icone={Paperclip} titulo="Anexo" cor="papel">
          <UploadAnexo
            escopo="agenda"
            anexos={form.anexos}
            onChange={(anexos) => mudar({ anexos })}
            onPendentesChange={setAnexosPendentes}
            max={5}
          />
        </Secao>
      </div>
      <div className={styles.agendaFooter}>
        <button
          type="button"
          className={`${styles.saveBtn} ${saved ? styles.saveBtnDone : ""}`}
          onClick={() => gravacao.executar(salvar)}
          disabled={
            gravacao.ocupado ||
            saved ||
            !preenchida ||
            semHora ||
            semAceitacao.length > 0 ||
            anexosPendentes > 0
          }
        >
          {saved ? (
            <>
              <Check size={18} /> Salvo
            </>
          ) : gravacao.ocupado ? (
            "Salvando…"
          ) : (
            "Salvar"
          )}
        </button>

        {anexosPendentes > 0 && !saved && (
          <div className={styles.minInfoHint} role="status">
            <AlertCircle size={16} />{" "}
            <span>
              Aguarde o anexo terminar de enviar, ou remova o que falhou.
            </span>
          </div>
        )}

        {!preenchida && !saved && (
          <div className={styles.minInfoHint} role="status">
            <AlertCircle size={16} />{" "}
            <span>Preencha ao menos uma informação para salvar.</span>
          </div>
        )}

        {gravacao.erro && (
          <div className={styles.saveError} role="alert">
            <AlertCircle size={16} /> <span>{gravacao.erro}</span>
          </div>
        )}

        {agendaId && (
          <button
            type="button"
            className={styles.removeAgendaBtn}
            onClick={() => setRemovendo(true)}
          >
            <Trash2 size={17} /> Remover agenda de hoje
          </button>
        )}
      </div>

      <ConfirmarAcao
        open={removendo}
        onClose={() => setRemovendo(false)}
        title="Remover agenda de hoje"
        onConfirm={async () => {
          if (!agendaId) return;
          await ProfessorService.removerAgenda(agendaId, criancaId);
          router.back();
        }}
      >
        Remover a agenda de hoje de <b>{nomeDaCrianca}</b>? Não é possível
        desfazer.
      </ConfirmarAcao>
    </div>
  );
}
