"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Send, Trash2 } from "lucide-react";
import {
  CabecalhoInterno,
  EstadoDaTela,
  Skeleton,
  UploadAnexo,
  Foto,
} from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { EventosService } from "@/services/eventos";
import { getApiErrorMessage } from "@/services/apiError";
import type { AnexoReferencia } from "@/types/anexo";
import type { FotoEvento } from "@/types/evento";
import { diaDoInstanteISO, formatarDiaMesAno } from "@/utils/data";
import styles from "./professor.module.css";

export function EventoMuralDetalheScreen({
  turmaId,
  eventoId,
}: {
  turmaId: string;
  eventoId: string;
}) {
  useTelaInterna();
  const router = useRouter();
  const evento = useFetch(
    () => EventosService.getById(eventoId, turmaId),
    [eventoId, turmaId],
  );

  const [fotos, setFotos] = useState<FotoEvento[]>([]);
  const [ordemErro, setOrdemErro] = useState<string | null>(null);

  const [novasFotos, setNovasFotos] = useState<AnexoReferencia[]>([]);
  const [uploaderKey, setUploaderKey] = useState(0);
  const [fotosPendentes, setFotosPendentes] = useState(0);
  const [commitBusy, setCommitBusy] = useState(false);
  const [commitErro, setCommitErro] = useState<string | null>(null);

  const [publicando, setPublicando] = useState(false);
  const [publicarErro, setPublicarErro] = useState<string | null>(null);
  const [notificouAgora, setNotificouAgora] = useState(false);

  useEffect(() => {
    if (!evento.data) return;
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setFotos(evento.data.fotos);
  }, [evento.data]);

  function voltar() {
    router.push(`/professor/turmas/${turmaId}/mural`);
  }

  async function persistirOrdem(proxima: FotoEvento[]) {
    setFotos(proxima);
    setOrdemErro(null);
    try {
      await EventosService.atualizarFotos(
        eventoId,
        proxima.map((f) => ({
          key: f.key,
          legenda: f.legenda,
          ordem: f.ordem,
        })),
      );
    } catch (err) {
      setOrdemErro(getApiErrorMessage(err));
      evento.reload();
    }
  }

  function mover(index: number, direcao: -1 | 1) {
    const alvo = index + direcao;
    if (alvo < 0 || alvo >= fotos.length) return;
    const proxima = [...fotos];
    [proxima[index], proxima[alvo]] = [proxima[alvo], proxima[index]];
    persistirOrdem(proxima.map((f, i) => ({ ...f, ordem: i })));
  }

  function editarLegendaLocal(key: string, legenda: string) {
    setFotos((atual) =>
      atual.map((f) => (f.key === key ? { ...f, legenda } : f)),
    );
  }

  function salvarLegenda() {
    persistirOrdem(fotos);
  }

  async function excluirFoto(key: string) {
    const anterior = fotos;
    setFotos((atual) => atual.filter((f) => f.key !== key));
    try {
      await EventosService.removerFoto(eventoId, key);
    } catch (err) {
      setFotos(anterior);
      setOrdemErro(getApiErrorMessage(err));
    }
  }

  async function commitarFotos() {
    if (novasFotos.length === 0 || fotosPendentes > 0) return;
    setCommitBusy(true);
    setCommitErro(null);
    try {
      await EventosService.adicionarFotos(eventoId, novasFotos);
      setNovasFotos([]);
      setUploaderKey((k) => k + 1);
      evento.reload();
    } catch (err) {
      setCommitErro(getApiErrorMessage(err));
    } finally {
      setCommitBusy(false);
    }
  }

  async function publicar() {
    setPublicando(true);
    setPublicarErro(null);
    try {
      const resultado = await EventosService.publicar(eventoId);
      setNotificouAgora(resultado.notificado);
      evento.reload();
    } catch (err) {
      setPublicarErro(getApiErrorMessage(err));
    } finally {
      setPublicando(false);
    }
  }

  if (evento.loading) {
    return (
      <div role="status" aria-label="Carregando…">
        <div className={styles.topRow}>
          <Skeleton width={38} height={38} radius="50%" />
        </div>
        <div className={styles.form}>
          <Skeleton width="100%" height={120} radius="var(--radius-md)" />
        </div>
      </div>
    );
  }

  if (evento.error || !evento.data) {
    return (
      <div>
        <CabecalhoInterno titulo="Evento" onVoltar={voltar} />
        <EstadoDaTela selo="Erro">
          {evento.error ?? "Evento não encontrado."}
        </EstadoDaTela>
      </div>
    );
  }

  const e = evento.data;
  const espacoDisponivel = Math.max(0, 50 - fotos.length);

  return (
    <div className={styles.tela}>
      <CabecalhoInterno
        titulo={e.titulo}
        sub={`${formatarDiaMesAno(e.data)} · ${fotos.length} foto${fotos.length === 1 ? "" : "s"}`}
        onVoltar={voltar}
      >
        {" "}
        <span
          className={e.publicado ? styles.badgePublished : styles.badgeDraft}
          style={{ marginLeft: "auto" }}
        >
          {e.publicado ? "Publicado" : "Rascunho"}
        </span>
      </CabecalhoInterno>

      <div className={styles.form}>
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <ImagePlus size={16} />
            Adicionar fotos
          </div>
          <UploadAnexo
            key={uploaderKey}
            escopo="mural"
            anexos={novasFotos}
            onChange={setNovasFotos}
            onPendentesChange={setFotosPendentes}
            max={espacoDisponivel}
          />
          {commitErro && (
            <div className={styles.saveError} role="alert">
              {commitErro}
            </div>
          )}
          <button
            type="button"
            className={styles.saveBtn}
            style={{ marginTop: 10 }}
            onClick={commitarFotos}
            disabled={
              novasFotos.length === 0 || commitBusy || fotosPendentes > 0
            }
          >
            {commitBusy
              ? "Adicionando…"
              : fotosPendentes > 0
                ? "Aguardando o envio das fotos…"
                : `Adicionar${novasFotos.length ? ` (${novasFotos.length})` : ""} à galeria`}
          </button>
        </div>

        {ordemErro && (
          <div className={styles.saveError} role="alert">
            {ordemErro}
          </div>
        )}

        {fotos.length === 0 ? (
          <EstadoDaTela icone={<ImagePlus size={24} />}>
            Nenhuma foto adicionada ainda.
          </EstadoDaTela>
        ) : (
          <div className={styles.fotoGrid}>
            {fotos.map((foto, i) => (
              <div key={foto.key} className={styles.fotoCard}>
                <div className={styles.fotoImgWrap}>
                  {foto.url && (
                    <Foto src={foto.url} className={styles.fotoImg} />
                  )}
                  <div className={styles.fotoOrdemAcoes}>
                    <button
                      type="button"
                      className={styles.fotoOrdemBtn}
                      onClick={() => mover(i, -1)}
                      disabled={i === 0}
                      aria-label="Mover para cima"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className={styles.fotoOrdemBtn}
                      onClick={() => mover(i, 1)}
                      disabled={i === fotos.length - 1}
                      aria-label="Mover para baixo"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </div>
                <div className={styles.fotoCardFoot}>
                  <input
                    className={styles.fotoLegendaInput}
                    placeholder="Legenda (opcional)"
                    value={foto.legenda ?? ""}
                    onChange={(ev) =>
                      editarLegendaLocal(foto.key, ev.target.value)
                    }
                    onBlur={salvarLegenda}
                  />
                  <button
                    type="button"
                    className={styles.fotoDeleteBtn}
                    onClick={() => excluirFoto(foto.key)}
                    aria-label="Remover foto"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.publicarBar}>
        <span className={styles.publicarStatus}>
          {e.publicado
            ? notificouAgora
              ? "Publicado agora — responsáveis notificados."
              : `Publicado em ${e.publicadoEm ? formatarDiaMesAno(diaDoInstanteISO(e.publicadoEm)) : ""}`
            : "Os responsáveis só veem depois de publicar."}
        </span>
        {!e.publicado && (
          <button
            type="button"
            className={styles.editBtn}
            onClick={publicar}
            disabled={publicando || fotos.length === 0}
          >
            <Send size={14} />
            {publicando ? "Publicando…" : "Publicar mural"}
          </button>
        )}
      </div>
      {publicarErro && (
        <div
          className={styles.saveError}
          role="alert"
          style={{ margin: "0 16px 16px" }}
        >
          {publicarErro}
        </div>
      )}
    </div>
  );
}
