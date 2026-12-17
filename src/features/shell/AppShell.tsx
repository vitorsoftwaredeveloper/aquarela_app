"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo, ThemeToggle } from "@/components";
import { useAuth } from "@/contexts/AuthContext";
import { usePageTitleValue } from "@/contexts/PageTitleContext";
import { storage } from "@/storage/localStorage";
import { iniciaisNome } from "@/utils/nome";
import { ROLE_LABEL } from "@/types/user";
import styles from "./AppShell.module.css";

export interface ItemMenu {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive?: (pathname: string) => boolean;
  disabled?: boolean;
  showDot?: boolean;
}

interface AppShellProps {
  area: "admin" | "professor" | "responsavel";
  navLabel: string;
  itens: ItemMenu[];
  acoesTopo?: ReactNode;
  logoDoMenuMobile?: number;
  children: ReactNode;
}

const estaNaRota = (pathname: string, href: string): boolean =>
  pathname === href || pathname.startsWith(`${href}/`);

const juntar = (...classes: (string | false | undefined)[]): string =>
  classes.filter(Boolean).join(" ");

export function AppShell({
  area,
  navLabel,
  itens,
  acoesTopo,
  logoDoMenuMobile = 30,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { title, subtitle, hideTopbar, wide, fixedHeight } =
    usePageTitleValue();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const collapsedKey = `${area}-sidebar-collapsed`;
  const mobileNavId = `${area}-mobile-nav`;
  const displayName = user?.name ?? user?.email ?? "—";
  const fecharMenu = () => setMenuOpen(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const fecharComEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", fecharComEsc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", fecharComEsc);
    };
  }, [menuOpen]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(storage.get<boolean>(collapsedKey) ?? false);
  }, [collapsedKey]);

  function toggleCollapsed() {
    storage.set(collapsedKey, !collapsed);
    setCollapsed(!collapsed);
  }

  async function handleSignOut() {
    await logout();
    router.replace("/login");
  }

  const navLinks = (onNavigate?: () => void, mini = false) =>
    itens.map(({ href, label, icon: Icon, isActive, disabled, showDot }) => {
      const active = isActive ? isActive(pathname) : estaNaRota(pathname, href);
      return (
        <Link
          key={label}
          href={href}
          onClick={(event) => {
            if (disabled) {
              event.preventDefault();
              return;
            }
            onNavigate?.();
          }}
          className={juntar(styles.navItem, active && styles.navActive)}
          aria-current={active ? "page" : undefined}
          aria-disabled={disabled}
          title={mini ? label : undefined}
        >
          <span className={styles.navIconWrap}>
            <Icon size={19} />
            {showDot && <span className={styles.navDot} aria-hidden />}
          </span>
          {!mini && label}
        </Link>
      );
    });

  const sidebarFooter = (mini = false) => (
    <div className={styles.sidebarFooter}>
      <div className={styles.who} title={mini ? displayName : undefined}>
        <div className={styles.whoAvatar} aria-hidden>
          {iniciaisNome(displayName)}
        </div>
        {!mini && (
          <div className={styles.whoText}>
            <div className={styles.whoName}>{displayName}</div>
            <div className={styles.whoRole}>
              {user?.role && ROLE_LABEL[user.role]}
            </div>
          </div>
        )}
      </div>
      <button
        type="button"
        className={styles.signOutBtn}
        onClick={handleSignOut}
        aria-label="Sair"
        title="Sair"
      >
        <LogOut size={18} />
        {!mini && "Sair"}
      </button>
    </div>
  );

  const rotuloRecolher = collapsed ? "Expandir menu" : "Retrair menu";

  return (
    <div
      data-area={area}
      className={juntar(
        "rotina rotina-app",
        styles.shell,
        collapsed && styles.shellCollapsed,
        fixedHeight && styles.shellFixed,
      )}
    >
      <aside
        className={juntar(styles.sidebar, collapsed && styles.sidebarCollapsed)}
      >
        <div className={styles.brand}>
          <Logo size={collapsed ? 30 : 90} />
          <button
            type="button"
            className={styles.collapseBtn}
            onClick={toggleCollapsed}
            aria-label={rotuloRecolher}
            title={rotuloRecolher}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        <nav className={styles.nav} aria-label={navLabel}>
          {navLinks(undefined, collapsed)}
        </nav>
        {sidebarFooter(collapsed)}
      </aside>

      <div className={styles.main}>
        {!hideTopbar && (
          <header className={styles.topbar}>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              aria-controls={mobileNavId}
            >
              <Menu size={22} />
            </button>
            {title ? (
              <div className={styles.topbarTitle}>
                <span className={styles.topbarTitleText}>{title}</span>
                {subtitle && (
                  <span className={styles.topbarSubtitle}>{subtitle}</span>
                )}
              </div>
            ) : (
              <div className={styles.topbarMobileBrand}>
                <Logo size={30} />
              </div>
            )}
            <div className={styles.topbarActions}>
              {acoesTopo}
              <span className={styles.topbarThemeToggle}>
                <ThemeToggle />
              </span>
            </div>
          </header>
        )}
        <main
          className={juntar(
            styles.content,
            wide && styles.contentWide,
            fixedHeight && styles.contentFixed,
          )}
        >
          {children}
        </main>
      </div>

      {menuOpen && (
        <div className={styles.mobileNavOverlay} onClick={fecharMenu}>
          <nav
            id={mobileNavId}
            className={styles.mobileNav}
            aria-label={navLabel}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.mobileNavHead}>
              <Logo size={logoDoMenuMobile} />
              <button
                type="button"
                className={styles.menuBtn}
                onClick={fecharMenu}
                aria-label="Fechar menu"
              >
                <X size={22} />
              </button>
            </div>
            <div className={styles.mobileNavLinks}>{navLinks(fecharMenu)}</div>
            {sidebarFooter()}
          </nav>
        </div>
      )}
    </div>
  );
}
