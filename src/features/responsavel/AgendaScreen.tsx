"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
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
import { cuidadosDe, linhaCuidados } from "@/types/crianca";
import { AgendaStory } from "./AgendaStory";
import styles from "./responsavel.module.css";

export function AgendaScreen({ criancaId }: { criancaId: string }) {
  useTelaInterna();
  const router = useRouter();
  const crianca = useFetch(
    () => CriancasService.getById(criancaId),
    [criancaId],
  );
  const agenda = useFetch(() => AgendaService.getDia(criancaId), [criancaId]);

  const c = crianca.data;
  const cuidados = cuidadosDe(c);
  const dia = agenda.data;

  return (
    <div>
      <CabecalhoInterno
        titulo={c?.nome ?? "Agenda"}
        sub={dia?.dataLabel ?? "Hoje"}
        onVoltar={() => router.back()}
      >
        <Link
          href={`/historico/${criancaId}`}
          className={styles.pushAction}
          style={{ marginLeft: "auto" }}
        >
          Histórico
        </Link>
      </CabecalhoInterno>

      {cuidados && (
        <div className={styles.careBand}>
          <span className={styles.careIcon}>
            <ShieldAlert size={18} />
          </span>
          <div className={styles.careText}>
            <b>Cuidados de hoje.</b> {linhaCuidados(cuidados)}
          </div>
        </div>
      )}

      {agenda.loading ? (
        <div className={styles.entries} role="status" aria-label="Carregando…">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.entry}>
              <Skeleton width={40} height={40} radius={12} />
              <span style={{ flex: 1 }}>
                <Skeleton width="40%" height={13} style={{ marginBottom: 6 }} />
                <Skeleton width="80%" height={13} />
              </span>
            </div>
          ))}
        </div>
      ) : agenda.error ? (
        <FalhaAoCarregar mensagem={agenda.error} onRepetir={agenda.reload} />
      ) : !dia ? (
        <EstadoDaTela selo="Sem registro hoje">
          Ainda não há anotações para este dia.
        </EstadoDaTela>
      ) : (
        <>
          <AgendaStory
            entries={dia.entries}
            criancaNome={c?.nome}
            professor={dia.professor}
            dataLabel={dia.dataLabel}
            anexos={dia.anexos}
          />
          {(dia.entries.length > 0 || (dia.anexos?.length ?? 0) > 0) && (
            <div className={styles.signedBy}>
              Registrado no fim do dia · Aquarela Kids
            </div>
          )}
        </>
      )}
    </div>
  );
}
