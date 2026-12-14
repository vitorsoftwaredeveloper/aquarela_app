import Link from "next/link";
import { LogoFull } from "@/components";
import { CONTATOS } from "./landing.data";
import styles from "./landing.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <LogoFull maxWidth={120} />
          <p>Berçário e hotelzinho. A rotina do seu filho, do jeitinho que ele merece.</p>
        </div>
        <nav className={styles.footerCol} aria-label="Acesso">
          <Link href="/simulador">Simulador de mensalidade</Link>
          <Link href="/login">Entrar</Link>
          <Link href="/redefinir-senha">Esqueci minha senha</Link>
        </nav>
        <ul className={styles.footerCol}>
          {CONTATOS.map((c) => (
            <li key={c.href}>
              <a
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                {c.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.footerBase}>© 2026 Aquarela Kids</div>
    </footer>
  );
}
