"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle, Images, Plus } from "lucide-react";
import { CabecalhoInterno, EstadoDaTela, Skeleton } from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { EventosService } from "@/services/eventos";
import { ProfessorService } from "@/services/professorService";
import { formatarDiaMesAno } from "@/utils/data";
import styles from "./professor.module.css";

export function MuralTurmaScreen({ turmaId }: { turmaId: string }) {
  useTelaInterna();
  const router = useRouter();
  const eventos = useFetch(() => EventosService.list({ turmaId }), [turmaId]);
  const alunos = useFetch(
    () => ProfessorService.listAlunos(turmaId),
    [turmaId],
  );

  const semConsentimento = (alunos.data ?? []).filter(
    (a) => !a.consentimentoImagem?.aceito,
  );
  const lista = eventos.data ?? [];

  return (
    <div>
      <CabecalhoInterno
        titulo="Mural de fotos"
        sub={
          alunos.loading ? "Carregando…" : `${alunos.data?.length ?? 0} alunos`
        }
        onVoltar={() => router.push("/professor/mural")}
      />

      {!alunos.loading && semConsentimento.length > 0 && (
        <div className={styles.consentBanner}>
          <AlertTriangle size={17} />
          <div>
            <div className={styles.consentBannerTitle}>
              Sem autorização de imagem
            </div>
            <div className={styles.consentBannerText}>
              {semConsentimento.map((a) => a.nome).join(", ")} — evite incluir
              nas fotos publicadas.
            </div>
          </div>
        </div>
      )}

      <button
        className={styles.novoPlanoBtn}
        onClick={() => router.push(`/professor/turmas/${turmaId}/mural/novo`)}
      >
        <Plus size={20} strokeWidth={2.5} />
        Novo evento
      </button>

      {eventos.loading ? (
        <div
          className={styles.eventoList}
          role="status"
          aria-label="Carregando…"
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.eventoCard}>
              <Skeleton width={54} height={54} radius={14} />
              <span style={{ flex: 1 }}>
                <Skeleton width="60%" height={15} style={{ marginBottom: 8 }} />
                <Skeleton width="35%" height={11} />
              </span>
            </div>
          ))}
        </div>
      ) : eventos.error ? (
        <EstadoDaTela selo="Erro">{eventos.error}</EstadoDaTela>
      ) : lista.length === 0 ? (
        <EstadoDaTela icone={<Images size={26} />}>
          Nenhum evento criado ainda para esta turma.
        </EstadoDaTela>
      ) : (
        <div className={styles.eventoList}>
          {lista.map((e) => (
            <button
              key={e._id}
              className={styles.eventoCard}
              onClick={() =>
                router.push(`/professor/turmas/${turmaId}/mural/${e._id}`)
              }
            >
              {e.fotos[0]?.url ? (
                <img
                  src={e.fotos[0].url}
                  alt=""
                  className={styles.eventoThumb}
                />
              ) : (
                <span
                  className={`${styles.eventoThumb} ${styles.eventoThumbEmpty}`}
                >
                  <Images size={20} />
                </span>
              )}
              <span style={{ flex: 1 }}>
                <span
                  className={styles.eventoTitle}
                  style={{ display: "block" }}
                >
                  {e.titulo}
                </span>
                <span className={styles.eventoMeta}>
                  {formatarDiaMesAno(e.data)} · {e.fotos.length} foto
                  {e.fotos.length === 1 ? "" : "s"}
                  <span
                    className={
                      e.publicado ? styles.badgePublished : styles.badgeDraft
                    }
                  >
                    {e.publicado ? "Publicado" : "Rascunho"}
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
