import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ConfigPrecosService } from "@/services/configPrecosService";
import {
  SUBTITULO_TIPO,
  inferirModo,
  valorDoDia,
} from "@/features/simulador/precos";
import type { CorEva } from "@/features/rotina/momentos";
import { formatBRLCompacto } from "@/utils/moeda";
import { FEATURE_ITEMS } from "./landing.data";
import styles from "./landing.module.css";

const CORES: CorEva[] = ["sun", "sky", "grass", "lilac"];

export async function Pricing() {
  const planos = await ConfigPrecosService.listPlanos();

  return (
    <section
      id="planos"
      className={styles.section}
      aria-labelledby="planos-title"
    >
      <div className={styles.sectionHead}>
        <h2 id="planos-title" className={styles.h2}>
          Quanto custa
        </h2>
        <p className={styles.sectionLead}>
          Valores de referência, atualizados pela escola. A proposta final é
          combinada na visita, sem compromisso.
        </p>
      </div>

      <div className={styles.plans}>
        {planos.map((p, i) => {
          const modo = inferirModo(p.nome);
          const valor = modo === "dias" ? valorDoDia(p) : p.valorMensal;
          return (
            <article
              key={p.nome}
              className={`${styles.plan} ${styles[`plan_${CORES[i % CORES.length]}`]}`}
            >
              <header className={styles.planHead}>
                <h3 className={styles.planName}>{p.nome}</h3>
                <p className={styles.planTagline}>{SUBTITULO_TIPO[p.tipo]}</p>
              </header>
              <div className={styles.planPrice}>
                <span className={styles.planValue}>
                  {formatBRLCompacto(valor)}
                </span>
                <span className={styles.planPer}>
                  por {modo === "dias" ? "dia" : "mês"}
                </span>
              </div>
              <ul className={styles.planItems}>
                {FEATURE_ITEMS[p.tipo].map((it) => (
                  <li key={it}>
                    <Check size={18} strokeWidth={3} aria-hidden />
                    {it}
                  </li>
                ))}
              </ul>
              <Link href="/simulador" className={styles.planCta}>
                Simular este plano
                <ArrowRight size={18} strokeWidth={2.5} aria-hidden />
              </Link>
            </article>
          );
        })}
      </div>

      <p className={styles.simLine}>
        Quer calcular por meses ou por dias avulsos?{" "}
        <Link href="/simulador" className={styles.inlineLink}>
          Abrir o simulador
        </Link>
      </p>
    </section>
  );
}
