import type { ReactNode } from "react";
import campos from "@/features/cadastroCrianca/cadastroCrianca.module.css";
import styles from "./criancas.module.css";

export function Etapa({
  titulo,
  dica,
  children,
}: {
  titulo: string;
  dica: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className={styles.stepTitle}>{titulo}</div>
      <p className={styles.stepHint}>{dica}</p>
      <div className={campos.campos}>{children}</div>
    </>
  );
}
