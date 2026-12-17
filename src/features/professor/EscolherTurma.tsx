"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { EstadoDaTela, Skeleton } from "@/components";
import { useFetch } from "@/hooks/useFetch";
import { ProfessorService } from "@/services/professorService";
import type { TurmaProfessor } from "@/types/professorAgenda";
import styles from "./professor.module.css";

const CORES = [
  "var(--r-sun)",
  "var(--r-sky)",
  "var(--r-grass)",
  "var(--r-lilac)",
];

export function EscolherTurma({
  icone,
  destino = "",
  detalhe,
}: {
  icone: ReactNode;
  destino?: string;
  detalhe?: (turma: TurmaProfessor) => ReactNode;
}) {
  const router = useRouter();
  const { data, loading, error } = useFetch(() =>
    ProfessorService.listMinhasTurmas(),
  );

  if (loading) return <TurmasCarregando />;
  if (error) return <EstadoDaTela selo="Erro">{error}</EstadoDaTela>;
  if (!data?.length) {
    return (
      <EstadoDaTela icone={icone}>
        Você ainda não tem turmas vinculadas.
      </EstadoDaTela>
    );
  }

  return (
    <div className={styles.turmaList}>
      {data.map((turma, i) => (
        <button
          key={turma._id}
          className={styles.turmaCard}
          onClick={() =>
            router.push(`/professor/turmas/${turma._id}${destino}`)
          }
        >
          <span
            className={styles.turmaLetter}
            style={{
              background: CORES[i % CORES.length],
              color: "var(--r-ink)",
            }}
          >
            {turma.nome.charAt(0).toUpperCase()}
          </span>
          <span style={{ flex: 1 }}>
            <span className={styles.turmaName} style={{ display: "block" }}>
              Turma {turma.nome}
            </span>
            <span className={styles.turmaMeta} style={{ display: "block" }}>
              {turma.totalCriancas}{" "}
              {turma.totalCriancas === 1 ? "criança" : "crianças"}
              {turma.periodo ? ` · ${turma.periodo}` : ""}
            </span>
          </span>
          {detalhe?.(turma)}
        </button>
      ))}
    </div>
  );
}

function TurmasCarregando() {
  return (
    <div className={styles.turmaList} role="status" aria-label="Carregando…">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className={styles.turmaCard}>
          <Skeleton width={50} height={50} radius={15} />
          <span style={{ flex: 1 }}>
            <Skeleton width="55%" height={16} style={{ marginBottom: 8 }} />
            <Skeleton width="35%" height={12} />
          </span>
          <Skeleton width={70} height={22} radius={20} />
        </div>
      ))}
    </div>
  );
}
