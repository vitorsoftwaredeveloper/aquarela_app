import { MessageCircle } from "lucide-react";
import { evaClass } from "@/features/rotina/EvaCard";
import { CONTATOS, PASSOS_VISITA, WHATSAPP_VISITA } from "./landing.data";
import styles from "./landing.module.css";

export function Visita() {
  return (
    <section id="visita" className={styles.visita} aria-labelledby="visita-title">
      <div className={styles.visitaInner}>
        <div className={styles.visitaCopy}>
          <h2 id="visita-title" className={styles.h2}>
            Venha conhecer a escola.
          </h2>
          <p className={styles.sectionLead}>
            Nada substitui ver de perto. Marque uma visita e conheça as salas,
            a rotina e quem vai cuidar do seu filho.
          </p>
          <a
            href={WHATSAPP_VISITA}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.cta}
          >
            <MessageCircle size={20} strokeWidth={2.5} aria-hidden />
            Agendar uma visita
          </a>
          <ul className={styles.contacts}>
            {CONTATOS.map((c) => (
              <li key={c.href}>
                <a
                  href={c.href}
                  className={styles.inlineLink}
                  target={c.href.startsWith("http") ? "_blank" : undefined}
                  rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                >
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ol className={styles.passos} aria-label="Como funciona a matrícula">
          {PASSOS_VISITA.map((p, i) => (
            <li key={p.titulo} className={`${evaClass(p.cor)} ${styles.passo}`}>
              <span className={styles.passoNum} aria-hidden>
                {i + 1}
              </span>
              <span className={styles.passoTitle}>{p.titulo}</span>
              <span className={styles.passoText}>{p.texto}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
