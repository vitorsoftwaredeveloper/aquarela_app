import type { ReactNode } from "react";
import { BackButton } from "../BackButton/BackButton";
import styles from "./CabecalhoInterno.module.css";

export function CabecalhoInterno({
  titulo,
  sub,
  figura,
  onVoltar,
  children,
}: {
  titulo: ReactNode;
  sub?: ReactNode;
  figura?: ReactNode;
  onVoltar: () => void;
  children?: ReactNode;
}) {
  return (
    <div className={styles.cabecalho}>
      <BackButton onClick={onVoltar} />
      {figura}
      <div className={styles.textos}>
        <div className={styles.titulo}>{titulo}</div>
        {sub && <div className={styles.sub}>{sub}</div>}
      </div>
      {children}
    </div>
  );
}
