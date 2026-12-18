"use client";

import { useRouter } from "next/navigation";
import { Paperclip, ShieldAlert } from "lucide-react";
import {
  CabecalhoInterno,
  EstadoDaTela,
  FalhaAoCarregar,
  Skeleton,
} from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { AgendaService } from "@/services/agendaService";
import { CriancasService } from "@/services/criancas";
import type { FrequenciaResumo } from "@/types/agenda";
import { HUMOR_ICON } from "@/types/professorAgenda";
import { AGENDA_VISUAL } from "@/features/responsavel/agendaVisual";
import styles from "./historico.module.css";

const ObsIcon = AGENDA_VISUAL.observacao.icon;

export function HistoricoScreen({
  criancaId,
  destacarFaltas = false,
}: {
  criancaId: string;
  destacarFaltas?: boolean;
}) {
  useTelaInterna();
  const router = useRouter();
  const crianca = useFetch(
    () => CriancasService.getById(criancaId),
    [criancaId],
  );
  const historico = useFetch(
    () => AgendaService.getHistorico(criancaId),
    [criancaId],
  );
  const frequencia = useFetch(
    () => AgendaService.getFrequencia(criancaId),
    [criancaId],
  );
  const dias = historico.data ?? [];

  return (
    <div>
      <CabecalhoInterno
        titulo="Histórico"
        sub={<>{crianca.data?.nome ?? "Criança"} · últimas semanas</>}
        onVoltar={() => router.back()}
      />

      {!!frequencia.data?.total && (
        <Frequencia resumo={frequencia.data} destacarFaltas={destacarFaltas} />
      )}

      {historico.loading ? (
        <div className={styles.histList} role="status" aria-label="Carregando…">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.histCard}>
              <div className={styles.histHead}>
                <Skeleton width={80} height={13} />
                <Skeleton width={60} height={12} />
              </div>
              <div className={styles.histChips}>
                <Skeleton width={54} height={19} radius={20} />
                <Skeleton width={70} height={19} radius={20} />
                <Skeleton width={46} height={19} radius={20} />
              </div>
            </div>
          ))}
        </div>
      ) : historico.error ? (
        <FalhaAoCarregar
          mensagem={historico.error}
          onRepetir={historico.reload}
        />
      ) : dias.length === 0 ? (
        <EstadoDaTela selo="Sem histórico">
          Ainda não há dias registrados.
        </EstadoDaTela>
      ) : (
        <div className={styles.histList}>
          {dias.map((h) => {
            const HumorIcon = h.humorValue
              ? HUMOR_ICON[h.humorValue]
              : undefined;
            return (
              <div key={h.data} className={styles.histCard}>
                <div className={styles.histHead}>
                  <span className={styles.histDate}>{h.dataLabel}</span>
                  <span className={styles.histMood}>
                    {HumorIcon && <HumorIcon size={14} aria-hidden />}{" "}
                    {h.humorLabel}
                  </span>
                </div>
                <div className={styles.histChips}>
                  {h.chips.map((chip) => (
                    <span key={chip} className={styles.histChip}>
                      {chip}
                    </span>
                  ))}
                </div>
                {h.alerta && (
                  <div className={styles.histAlert}>
                    <ShieldAlert size={14} /> {h.alerta}
                  </div>
                )}
                {h.observacoes && (
                  <div className={styles.histObs}>
                    <ObsIcon size={14} />
                    <span>{h.observacoes}</span>
                  </div>
                )}
                {!!h.anexos?.length && (
                  <div className={styles.histAnexos}>
                    {h.anexos.map((anexo) => (
                      <a
                        key={anexo.key}
                        href={anexo.url}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.histAnexoLink}
                      >
                        <Paperclip size={12} /> {anexo.nome}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Frequencia({
  resumo,
  destacarFaltas,
}: {
  resumo: FrequenciaResumo;
  destacarFaltas: boolean;
}) {
  const itens = [
    { rotulo: "Presenças", valor: resumo.presente, falta: false },
    { rotulo: "Faltas", valor: resumo.falta, falta: true },
    { rotulo: "Atrasos", valor: resumo.atrasado, falta: true },
  ];
  return (
    <div className={styles.freqResumo}>
      {itens.map(({ rotulo, valor, falta }) => (
        <div
          key={rotulo}
          className={`${styles.freqItem} ${destacarFaltas && falta && valor > 0 ? styles.freqItemAlerta : ""}`}
        >
          <span className={styles.freqValue}>{valor}</span>
          <span className={styles.freqLabel}>{rotulo}</span>
        </div>
      ))}
    </div>
  );
}
