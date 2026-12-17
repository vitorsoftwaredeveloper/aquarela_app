"use client";

import {
  BookOpen,
  CalendarCheck,
  Images,
  MessageCircle,
  User,
} from "lucide-react";
import { AppShell, type ItemMenu } from "../shell/AppShell";

const ehMural = (pathname: string) => pathname.includes("/mural");
const ehPlanos = (pathname: string) => pathname.includes("/planos-aula");

const ITENS: ItemMenu[] = [
  {
    href: "/professor/turmas",
    label: "Agenda",
    icon: CalendarCheck,
    isActive: (pathname) =>
      pathname.startsWith("/professor/turmas") &&
      !ehMural(pathname) &&
      !ehPlanos(pathname),
  },
  { href: "/professor/recados", label: "Recados", icon: MessageCircle },
  {
    href: "/professor/mural",
    label: "Mural",
    icon: Images,
    isActive: ehMural,
  },
  {
    href: "/professor/planos-aula",
    label: "Planos",
    icon: BookOpen,
    isActive: ehPlanos,
  },
  { href: "/professor/perfil", label: "Perfil", icon: User },
];

export function ProfessorShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell area="professor" navLabel="Professor" itens={ITENS}>
      {children}
    </AppShell>
  );
}
