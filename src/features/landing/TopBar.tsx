import Link from "next/link";
import { LogIn } from "lucide-react";
import { LogoFull } from "@/components";
import { NAV_LINKS } from "./landing.data";
import styles from "./landing.module.css";

export function TopBar() {
  return (
    <header className={styles.topbar}>
      <div className={styles.topbarInner}>
        <Link href="/" className={styles.brand} aria-label="Aquarela Kids, início">
          <LogoFull maxWidth={112} />
        </Link>
        <nav className={styles.nav} aria-label="Seções">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className={styles.navLink}>
              {l.label}
            </a>
          ))}
        </nav>
        <Link href="/login" className={styles.enter}>
          <LogIn size={17} strokeWidth={2.5} aria-hidden />
          Entrar
        </Link>
      </div>
    </header>
  );
}
