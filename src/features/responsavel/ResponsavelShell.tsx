"use client";

import { Home, Images, MessageCircle, User, Wallet } from "lucide-react";
import { useResponsavel } from "@/contexts/ResponsavelContext";
import { AppShell, type ItemMenu } from "../shell/AppShell";
import { ChildSwitcher } from "./ChildSwitcher";

export function ResponsavelShell({ children }: { children: React.ReactNode }) {
  const { activeId, inadimplencia } = useResponsavel();

  const itens: ItemMenu[] = [
    { href: "/inicio", label: "Início", icon: Home },
    {
      href: activeId ? `/recados/${activeId}` : "/inicio",
      label: "Recados",
      icon: MessageCircle,
      isActive: (pathname) => pathname.startsWith("/recados/"),
      disabled: !activeId,
    },
    { href: "/mural", label: "Mural", icon: Images },
    {
      href: "/financeiro",
      label: "Financeiro",
      icon: Wallet,
      showDot: inadimplencia.inadimplente,
    },
    { href: "/perfil", label: "Perfil", icon: User },
  ];

  return (
    <AppShell
      area="responsavel"
      navLabel="Navegação"
      itens={itens}
      acoesTopo={<ChildSwitcher />}
      logoDoMenuMobile={84}
    >
      {children}
    </AppShell>
  );
}
