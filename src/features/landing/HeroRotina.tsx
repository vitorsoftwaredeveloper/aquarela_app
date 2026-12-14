import Link from "next/link";
import { Calculator, MessageCircle } from "lucide-react";
import { RoutineBoard } from "@/features/rotina/RoutineBoard";
import { WHATSAPP_VISITA } from "./landing.data";
import styles from "./landing.module.css";

export function HeroRotina() {
  return (
    <section id="rotina" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroTop}>
        <h1 id="hero-title" className={styles.heroTitle}>
          O dia do seu filho,{" "}
          <span className={styles.cutStrip}>ficha por ficha.</span>
        </h1>
        <div className={styles.heroAside}>
          <p className={styles.lead}>
            Na Aquarela Kids, a educadora registra cada momento da rotina e você
            recebe no celular na mesma hora: refeição, soneca, humor, cuidados,
            fotos e recados.
          </p>
          <div className={styles.ctas}>
            <a
              href={WHATSAPP_VISITA}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.cta}
            >
              <MessageCircle size={20} strokeWidth={2.5} aria-hidden />
              Agendar uma visita
            </a>
            <Link href="/simulador" className={styles.ctaAlt}>
              <Calculator size={20} strokeWidth={2.5} aria-hidden />
              Simular mensalidade
            </Link>
          </div>
        </div>
      </div>
      <RoutineBoard />
    </section>
  );
}
