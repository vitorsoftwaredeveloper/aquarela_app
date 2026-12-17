"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { Avatar, EstadoDaTela, Skeleton } from "@/components";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { useRecadosNaoLidos } from "@/hooks/useRecadosNaoLidos";
import { ProfessorService } from "@/services/professorService";
import { sortearCoresAvatar } from "@/types/crianca";
import type { AlunoTurma } from "@/types/professorAgenda";
import { useNomeDoProfessor } from "./useNomeDoProfessor";
import styles from "./professor.module.css";

interface AlunoComTurma extends AlunoTurma {
  turmaNome: string;
}

async function listarAlunosDasTurmas(): Promise<AlunoComTurma[]> {
  const turmas = await ProfessorService.listMinhasTurmas();
  const alunosPorTurma = await Promise.all(
    turmas.map(async (turma) => {
      const alunos = await ProfessorService.listAlunos(turma._id);
      return alunos.map((aluno) => ({ ...aluno, turmaNome: turma.nome }));
    }),
  );
  return alunosPorTurma.flat();
}

export function RecadosListScreen() {
  const router = useRouter();
  const nome = useNomeDoProfessor();
  const { data: alunos, loading, error } = useFetch(listarAlunosDasTurmas);
  const naoLidos = useRecadosNaoLidos();

  const avatarColors = useMemo(
    () => sortearCoresAvatar((alunos ?? []).map((a) => a._id)),
    [alunos],
  );

  const ordenados = [...(alunos ?? [])].sort(
    (a, b) =>
      Number(naoLidos.has(b._id)) - Number(naoLidos.has(a._id)) ||
      a.nome.localeCompare(b.nome),
  );

  usePageTitle(
    "Recados",
    loading ? "Carregando…" : `${nome} · ${ordenados.length} alunos`,
  );

  return (
    <div>
      {loading ? (
        <div
          className={styles.alunoList}
          role="status"
          aria-label="Carregando…"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={styles.alunoCard}>
              <Skeleton width={46} height={46} radius={14} />
              <span style={{ flex: 1 }}>
                <Skeleton width="50%" height={14} style={{ marginBottom: 8 }} />
                <Skeleton width="30%" height={11} />
              </span>
            </div>
          ))}
        </div>
      ) : error ? (
        <EstadoDaTela selo="Erro">{error}</EstadoDaTela>
      ) : ordenados.length === 0 ? (
        <EstadoDaTela selo="Sem alunos">
          Nenhuma criança vinculada às suas turmas ainda.
        </EstadoDaTela>
      ) : (
        <div className={styles.alunoList}>
          {ordenados.map((aluno) => {
            const temNaoLido = naoLidos.has(aluno._id);
            return (
              <button
                key={aluno._id}
                className={styles.alunoCard}
                onClick={() => router.push(`/professor/recados/${aluno._id}`)}
              >
                <Avatar
                  nome={aluno.nome}
                  fotoUrl={aluno.fotoUrl}
                  bg={avatarColors[aluno._id]}
                  className={styles.alunoAvatar}
                />
                <span style={{ flex: 1 }}>
                  <span
                    className={styles.alunoName}
                    style={{ display: "block" }}
                  >
                    {aluno.nome}
                  </span>
                  <span
                    className={styles.alunoSub}
                    style={{ display: "block" }}
                  >
                    {aluno.turmaNome}
                  </span>
                </span>
                {temNaoLido ? (
                  <span
                    className={styles.status}
                    style={{
                      color: "#fff",
                      background: "var(--color-danger)",
                    }}
                  >
                    Novo
                  </span>
                ) : (
                  <MessageCircle
                    size={18}
                    style={{ color: "var(--text-mute)" }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
