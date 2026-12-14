"use client";

import { useEffect, useState } from "react";
import { EvaFace, evaClass } from "./EvaCard";
import { MOMENTOS, momentoDaHora, saudacao } from "./momentos";
import styles from "./NowPanel.module.css";

interface Agora {
  ola: string;
  indice: number;
  aberto: boolean;
}

export function NowPanel() {
  const [agora, setAgora] = useState<Agora | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const data = new Date();
      const { indice, aberto } = momentoDaHora(data);
      setAgora({ ola: saudacao(data), indice, aberto });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const indice = agora?.indice ?? 0;
  const momento = MOMENTOS[indice];

  return (
    <div className={styles.panel} data-ready={agora !== null}>
      <p className={styles.hello}>{agora?.ola ?? "Olá"}!</p>
      <p className={styles.line}>
        {agora?.aberto
          ? "Agora, na Aquarela, é hora de:"
          : "A escola abre às 7h. Amanhã começa assim:"}
      </p>
      <div className={`${evaClass(momento.cor)} ${styles.big}`}>
        <EvaFace icon={momento.icon} nome={momento.nome} />
      </div>
      <ol className={styles.mini} aria-label="Rotina do dia">
        {MOMENTOS.map((m, i) => {
          const Icon = m.icon;
          return (
            <li
              key={m.id}
              className={`${evaClass(m.cor)} ${styles.miniCard}`}
              data-current={i === indice}
              title={m.nome}
            >
              <Icon size={18} strokeWidth={2.4} aria-hidden />
              <span className={styles.srOnly}>{m.nome}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
