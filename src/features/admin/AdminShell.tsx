"use client";

import {
  Baby,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  School,
  UserCog,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell, type ItemMenu } from "../shell/AppShell";

const ITENS: (ItemMenu & { somenteAdmin?: boolean })[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/criancas", label: "Crianças", icon: Baby },
  { href: "/admin/turmas", label: "Turmas", icon: School },
  { href: "/admin/professores", label: "Professores", icon: GraduationCap },
  {
    href: "/admin/usuarios",
    label: "Usuários",
    icon: UserCog,
    somenteAdmin: true,
  },
  { href: "/admin/avisos", label: "Avisos", icon: Megaphone },
  {
    href: "/admin/financeiro",
    label: "Financeiro",
    icon: Wallet,
    somenteAdmin: true,
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const itens = ITENS.filter(
    (item) => !item.somenteAdmin || user?.role === "admin",
  );

  return (
    <AppShell area="admin" navLabel="Administração" itens={itens}>
      {children}
    </AppShell>
  );
}
