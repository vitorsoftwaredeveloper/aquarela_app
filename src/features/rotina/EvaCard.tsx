import type { LucideIcon } from "lucide-react";
import type { CorEva } from "./momentos";
import styles from "./EvaCard.module.css";

export function evaClass(cor: CorEva): string {
  return `${styles.card} ${styles[cor]}`;
}

export function EvaFace({
  icon: Icon,
  nome,
  tack = true,
}: {
  icon: LucideIcon;
  nome: string;
  tack?: boolean;
}) {
  return (
    <>
      {tack && <span className={styles.tack} aria-hidden />}
      <span className={styles.picto} aria-hidden>
        <Icon size={30} strokeWidth={2.25} />
      </span>
      <span>{nome}</span>
    </>
  );
}
