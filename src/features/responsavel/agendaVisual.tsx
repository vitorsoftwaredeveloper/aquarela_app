import {
  AlertTriangle,
  Baby,
  BookOpen,
  CalendarCheck,
  Moon,
  Palette,
  Pill,
  Smile,
  StickyNote,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { AgendaTipo } from "@/types/agenda";

const FOAM_INK = "var(--r-ink)";
const CARE = {
  bg: "var(--color-danger-soft)",
  fg: "var(--color-danger-strong)",
};

export const AGENDA_VISUAL: Record<
  AgendaTipo,
  { icon: LucideIcon; bg: string; fg: string }
> = {
  alimentacao: { icon: Utensils, bg: "var(--r-grass)", fg: FOAM_INK },
  sono: { icon: Moon, bg: "var(--r-sky)", fg: FOAM_INK },
  atividade: { icon: Palette, bg: "var(--r-lilac)", fg: FOAM_INK },
  humor: { icon: Smile, bg: "var(--r-sun)", fg: FOAM_INK },
  higiene: { icon: Baby, bg: "var(--r-sky)", fg: FOAM_INK },
  medicacao: { icon: Pill, ...CARE },
  intercorrencia: { icon: AlertTriangle, ...CARE },
  observacao: { icon: StickyNote, bg: "var(--color-accent-soft)", fg: "var(--text)" },
  tarefaCasa: { icon: BookOpen, bg: "var(--r-lilac)", fg: FOAM_INK },
  presenca: { icon: CalendarCheck, bg: "var(--r-sun)", fg: FOAM_INK },
};
