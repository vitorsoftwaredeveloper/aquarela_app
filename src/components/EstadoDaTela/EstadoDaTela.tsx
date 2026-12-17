import type { ReactNode } from "react";
import styles from "./EstadoDaTela.module.css";

export function EstadoDaTela({
  selo,
  icone,
  acao,
  children,
}: {
  selo?: string;
  icone?: ReactNode;
  acao?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.estado}>
      {selo && <span className={styles.selo}>{selo}</span>}
      {icone}
      <p>{children}</p>
      {acao}
    </div>
  );
}
