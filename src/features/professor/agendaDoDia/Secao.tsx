import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import styles from "../professor.module.css";

const COR = {
  padrao: "",
  verde: styles.headIconGrass,
  vermelho: styles.headIconCare,
  papel: styles.headIconPaper,
};

export function Secao({
  icone: Icone,
  titulo,
  cor = "padrao",
  dica,
  children,
}: {
  icone: LucideIcon;
  titulo: string;
  cor?: keyof typeof COR;
  dica?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.card}>
      <div
        className={styles.cardHead}
        style={dica ? { marginBottom: 0 } : undefined}
      >
        <Icone size={17} className={`${styles.headIcon} ${COR[cor]}`} />{" "}
        {titulo}
      </div>
      {dica && <div className={styles.cardHint}>{dica}</div>}
      {children}
    </section>
  );
}

export function Detalhe({
  rotulo,
  children,
}: {
  rotulo: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.mealRow}>
      <div className={styles.mealLabel}>{rotulo}</div>
      {children}
    </div>
  );
}
