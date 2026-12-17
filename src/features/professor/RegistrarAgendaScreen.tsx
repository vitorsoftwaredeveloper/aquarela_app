"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pill, ShieldAlert } from "lucide-react";
import { CabecalhoInterno, EstadoDaTela, Skeleton } from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { CriancasService } from "@/services/criancas";
import { ProfessorService } from "@/services/professorService";
import { cuidadosDe } from "@/types/crianca";
import { FormularioAgenda } from "./agendaDoDia/FormularioAgenda";
import styles from "./professor.module.css";

export function RegistrarAgendaScreen({ criancaId }: { criancaId: string }) {
  useTelaInterna();
  const router = useRouter();
  const crianca = useFetch(
    () => CriancasService.getById(criancaId),
    [criancaId],
  );
  const agendaExistente = useFetch(
    () => ProfessorService.getAgendaDoDia(criancaId),
    [criancaId],
  );
  const c = crianca.data;
  const cuidados = cuidadosDe(c);

  const carregando = crianca.loading || agendaExistente.loading;
  const erroCarregar = crianca.error || agendaExistente.error;

  return (
    <div>
      <CabecalhoInterno
        titulo={carregando ? "Carregando…" : (c?.nome ?? "Agenda do dia")}
        sub="Agenda de hoje"
        onVoltar={() => router.back()}
      >
        <Link
          href={`/professor/historico/${criancaId}`}
          className={`${styles.pushAction} ${styles.pushActionStrong}`}
        >
          Histórico
        </Link>
      </CabecalhoInterno>

      {carregando ? (
        <div
          className={styles.form}
          role="status"
          aria-label="Carregando agenda…"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <section key={i} className={styles.card}>
              <Skeleton width={130} height={15} style={{ marginBottom: 14 }} />
              <div className={styles.chipRow}>
                {Array.from({ length: 4 }).map((_, c) => (
                  <Skeleton key={c} width={72} height={34} radius={20} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : erroCarregar ? (
        <EstadoDaTela selo="Erro">{erroCarregar}</EstadoDaTela>
      ) : (
        <>
          {cuidados && (
            <div className={styles.careStrip}>
              {cuidados.alergias.length > 0 && (
                <span className={styles.careItem}>
                  <ShieldAlert size={14} /> Alergia:{" "}
                  {cuidados.alergias.join(", ")}
                </span>
              )}
              {cuidados.medicacoes.length > 0 && (
                <span className={styles.careItem}>
                  <Pill size={14} /> {cuidados.medicacoes.join(" · ")}
                </span>
              )}
            </div>
          )}

          <FormularioAgenda
            key={criancaId}
            criancaId={criancaId}
            nomeDaCrianca={c?.nome}
            agenda={agendaExistente.data}
          />
        </>
      )}
    </div>
  );
}
