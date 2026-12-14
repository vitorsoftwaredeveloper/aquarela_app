import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LogoFull } from "@/components";
import styles from "./recado.module.css";

interface RecadoCardProps {
  greeting: string;
  message: ReactNode;
  stageKey: string;
  children?: ReactNode;
}

export function RecadoCard({
  greeting,
  message,
  stageKey,
  children,
}: RecadoCardProps) {
  return (
    <div className={`rotina ${styles.page}`}>
      <div className={styles.column}>
        <header className={styles.top}>
          <Link href="/" className={styles.brand} aria-label="Aquarela Kids, página inicial">
            <LogoFull maxWidth={120} />
          </Link>
          <Link href="/login" className={styles.backLink}>
            <ArrowLeft size={16} strokeWidth={2.5} aria-hidden /> Voltar ao login
          </Link>
        </header>

        <main className={styles.paper}>
          <span className={styles.tab} aria-hidden />
          <div key={stageKey} className={styles.stage}>
            <h1 className={styles.greeting}>{greeting}</h1>
            <div className={styles.message}>{message}</div>
            {children}
          </div>
          <p className={styles.signature}>Recado da Equipe Aquarela Kids</p>
        </main>
      </div>
    </div>
  );
}
