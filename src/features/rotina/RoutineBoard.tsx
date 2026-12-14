"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { EvaFace, evaClass } from "./EvaCard";
import { MOMENTOS, momentoDaHora } from "./momentos";
import styles from "./RoutineBoard.module.css";

const INDICE_INICIAL = 4;

export function RoutineBoard() {
  const [ativo, setAtivo] = useState(INDICE_INICIAL);
  const [agora, setAgora] = useState<number | null>(null);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const stripRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const { indice, aberto } = momentoDaHora(new Date());
      if (!aberto) return;
      setAgora(indice);
      setAtivo(indice);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const strip = stripRef.current;
    const tab = tabsRef.current[ativo];
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    const alvo = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
    strip.scrollTo({ left: alvo, behavior: "smooth" });
  }, [ativo]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const passos: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      Home: -ativo,
      End: MOMENTOS.length - 1 - ativo,
    };
    const passo = passos[e.key];
    if (passo === undefined) return;
    e.preventDefault();
    const proximo = (ativo + passo + MOMENTOS.length) % MOMENTOS.length;
    setAtivo(proximo);
    tabsRef.current[proximo]?.focus();
  }

  const momento = MOMENTOS[ativo];
  const painelId = `${baseId}-painel`;

  return (
    <div className={styles.board}>
      <div className={styles.boardHead}>
        <h2 className={styles.boardTitle}>Nossa rotina</h2>
        <p className={styles.boardHint}>
          Toque numa ficha e veja o que a família recebe.
        </p>
      </div>

      <div className={styles.stripWrap}>
        <span className={styles.velcro} aria-hidden />
        <div
          ref={stripRef}
          className={styles.strip}
          role="tablist"
          aria-label="Momentos do dia na escola"
          onKeyDown={onKeyDown}
        >
          {MOMENTOS.map((m, i) => {
            const selecionado = i === ativo;
            return (
              <button
                key={m.id}
                ref={(el) => {
                  tabsRef.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${m.id}`}
                aria-selected={selecionado}
                aria-controls={painelId}
                tabIndex={selecionado ? 0 : -1}
                className={`${evaClass(m.cor)} ${styles.tab}`}
                onClick={() => setAtivo(i)}
              >
                {agora === i && <span className={styles.now}>agora</span>}
                <EvaFace icon={m.icon} nome={m.nome} />
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={painelId}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${momento.id}`}
        aria-live="polite"
        className={styles.tray}
      >
        <div key={momento.id} className={styles.note}>
          <span className={styles.stamp}>{momento.hora}</span>
          <div className={styles.noteBody}>
            <p className={styles.noteText}>
              <strong>{momento.nome}:</strong> {momento.nota}
            </p>
            {momento.detalhes.length > 0 && (
              <ul className={styles.details}>
                {momento.detalhes.map((d) => {
                  const Icon = d.icon;
                  return (
                    <li
                      key={d.texto}
                      className={d.cuidado ? styles.care : styles.detail}
                    >
                      <Icon size={16} strokeWidth={2.5} aria-hidden />
                      {d.cuidado && <span className={styles.srOnly}>Cuidado: </span>}
                      {d.texto}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <span className={styles.sign}>Prof. Alice</span>
        </div>
        <span className={styles.example}>exemplo de um dia</span>
      </div>
    </div>
  );
}
