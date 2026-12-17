"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  Copy,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  CabecalhoInterno,
  EstadoDaTela,
  Modal,
  Select,
  Skeleton,
  MensagemErro,
} from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { PlanosAulaService } from "@/services/planosAula";
import { ProfessorService } from "@/services/professorService";
import { useAcao } from "@/hooks/useAcao";
import type { PlanoAula } from "@/types/planoAula";
import { formatarDia } from "@/utils/data";
import styles from "./professor.module.css";

const semPonto = (texto: string): string => texto.replace(".", "");

function rotuloDaData(iso: string): string {
  const dia = semPonto(formatarDia(iso, { day: "2-digit", month: "short" }));
  const semana = semPonto(formatarDia(iso, { weekday: "short" }));
  return `${dia} · ${semana.replace(/^\w/, (c) => c.toUpperCase())}`;
}

export function PlanosAulaScreen({ turmaId }: { turmaId: string }) {
  useTelaInterna();
  const router = useRouter();
  const { data, loading, error, reload } = useFetch(
    () => PlanosAulaService.list(turmaId),
    [turmaId],
  );
  const planos = data ?? [];

  const [deleting, setDeleting] = useState<PlanoAula | null>(null);
  const remocao = useAcao();

  const [duplicating, setDuplicating] = useState<PlanoAula | null>(null);
  const [destinoTurmaId, setDestinoTurmaId] = useState("");
  const duplicacao = useAcao();
  const { data: turmasData } = useFetch(() =>
    ProfessorService.listMinhasTurmas(),
  );
  const outrasTurmas = useMemo(
    () => (turmasData ?? []).filter((t) => t._id !== turmaId),
    [turmasData, turmaId],
  );
  const turmaAtual = turmasData?.find((t) => t._id === turmaId);

  async function confirmDelete(plano: PlanoAula) {
    await PlanosAulaService.remove(plano._id);
    setDeleting(null);
    reload();
  }

  function abrirDuplicar(plano: PlanoAula) {
    duplicacao.limparErro();
    setDestinoTurmaId("");
    setDuplicating(plano);
  }

  async function confirmDuplicate(plano: PlanoAula) {
    await PlanosAulaService.create(destinoTurmaId, {
      titulo: plano.titulo,
      descricao: plano.descricao,
      data: plano.data.slice(0, 10),
      objetivos: plano.objetivos,
      materiais: plano.materiais,
    });
    setDuplicating(null);
    router.push(`/professor/turmas/${destinoTurmaId}/planos-aula`);
  }

  return (
    <div>
      <CabecalhoInterno
        titulo="Planos de aula"
        sub={turmaAtual?.nome ?? "Turma"}
        onVoltar={() => router.push("/professor/planos-aula")}
      />

      <button
        className={styles.novoPlanoBtn}
        onClick={() =>
          router.push(`/professor/turmas/${turmaId}/planos-aula/novo`)
        }
      >
        <Plus size={20} strokeWidth={2.5} />
        Novo plano
      </button>

      {loading ? (
        <div
          className={styles.planoList}
          role="status"
          aria-label="Carregando…"
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.planoCard}>
              <Skeleton width={78} height={20} radius={20} />
              <Skeleton width="65%" height={16} style={{ marginTop: 9 }} />
              <Skeleton width="95%" height={12} style={{ marginTop: 8 }} />
              <Skeleton width="80%" height={12} style={{ marginTop: 6 }} />
              <div className={styles.planoFooter}>
                <Skeleton width="35%" height={12} />
                <div className={styles.planoActions}>
                  <Skeleton width={74} height={32} radius={10} />
                  <Skeleton width={32} height={32} radius={10} />
                  <Skeleton width={32} height={32} radius={10} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <EstadoDaTela selo="Erro">{error}</EstadoDaTela>
      ) : planos.length === 0 ? (
        <EstadoDaTela icone={<BookOpen size={26} />}>
          Nenhum plano de aula cadastrado para esta turma.
        </EstadoDaTela>
      ) : (
        <div className={styles.planoList}>
          {planos.map((p) => (
            <div key={p._id} className={styles.planoCard}>
              <span className={styles.planoDate}>{rotuloDaData(p.data)}</span>
              <span className={styles.planoTitle}>{p.titulo}</span>
              <p className={styles.planoDesc}>{p.descricao}</p>
              {!!p.objetivos?.length && (
                <ul className={styles.planoChecklist}>
                  {p.objetivos.map((o) => (
                    <li key={o}>
                      <Check size={13} />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className={styles.planoFooter}>
                {!!p.materiais?.length && (
                  <span className={styles.planoMateriais}>
                    <Paperclip size={13} />
                    Materiais: {p.materiais.join(", ")}
                  </span>
                )}
                <div className={styles.planoActions}>
                  <button
                    className={styles.editBtn}
                    onClick={() =>
                      router.push(
                        `/professor/turmas/${turmaId}/planos-aula/${p._id}`,
                      )
                    }
                  >
                    <Pencil size={13} />
                    Editar
                  </button>
                  <button
                    className={styles.iconBtn}
                    onClick={() => abrirDuplicar(p)}
                    aria-label={`Duplicar ${p.titulo} para outra turma`}
                  >
                    <Copy size={15} />
                  </button>
                  <button
                    className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                    onClick={() => {
                      remocao.limparErro();
                      setDeleting(p);
                    }}
                    aria-label={`Remover ${p.titulo}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Remover plano de aula"
        footer={
          <>
            <button
              type="button"
              className={styles.modalCancelBtn}
              onClick={() => setDeleting(null)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={styles.modalConfirmBtn}
              onClick={() =>
                deleting && remocao.executar(() => confirmDelete(deleting))
              }
              disabled={remocao.ocupado}
            >
              {remocao.ocupado ? "Removendo…" : "Remover"}
            </button>
          </>
        }
      >
        <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text-soft)" }}>
          Remover <b>{deleting?.titulo}</b>?
        </p>
        <MensagemErro mensagem={remocao.erro} style={{ marginTop: 10 }} />
      </Modal>

      <Modal
        open={!!duplicating}
        onClose={() => setDuplicating(null)}
        title="Duplicar plano de aula"
        footer={
          <>
            <button
              type="button"
              className={styles.modalCancelBtn}
              onClick={() => setDuplicating(null)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={styles.modalConfirmBtn}
              onClick={() =>
                duplicating &&
                duplicacao.executar(() => confirmDuplicate(duplicating))
              }
              disabled={duplicacao.ocupado || !destinoTurmaId}
            >
              {duplicacao.ocupado ? "Duplicando…" : "Duplicar"}
            </button>
          </>
        }
      >
        <p
          style={{
            fontSize: 14,
            lineHeight: 1.6,
            color: "var(--text-soft)",
            marginBottom: 14,
          }}
        >
          Duplicar <b>{duplicating?.titulo}</b> para qual turma?
        </p>
        {outrasTurmas.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--text-dim)" }}>
            Você não tem outras turmas vinculadas.
          </p>
        ) : (
          <Select
            label="Turma de destino"
            placeholder="Selecione uma turma"
            value={destinoTurmaId}
            onChange={(e) => setDestinoTurmaId(e.target.value)}
            options={outrasTurmas.map((t) => ({
              value: t._id,
              label: `Turma ${t.nome}`,
            }))}
          />
        )}
        <MensagemErro mensagem={duplicacao.erro} style={{ marginTop: 10 }} />
      </Modal>
    </div>
  );
}
