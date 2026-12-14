import {
  Apple,
  Backpack,
  Camera,
  CircleCheck,
  House,
  Moon,
  Palette,
  Pill,
  ShieldCheck,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export type CorEva = "sky" | "sun" | "grass" | "lilac";

export interface DetalheMomento {
  icon: LucideIcon;
  texto: string;
  cuidado?: boolean;
}

export interface Momento {
  id: string;
  nome: string;
  hora: string;
  inicioMin: number;
  icon: LucideIcon;
  cor: CorEva;
  nota: string;
  detalhes: DetalheMomento[];
}

export const MOMENTOS: Momento[] = [
  {
    id: "chegada",
    nome: "Chegada",
    hora: "07:32",
    inicioMin: 7 * 60,
    icon: Backpack,
    cor: "sky",
    nota: "Chegou animada e trouxe o paninho de dormir.",
    detalhes: [{ icon: CircleCheck, texto: "Presença: presente" }],
  },
  {
    id: "roda",
    nome: "Roda",
    hora: "08:15",
    inicioMin: 8 * 60,
    icon: Users,
    cor: "sun",
    nota: "Na roda de conversa contou do passeio de domingo.",
    detalhes: [],
  },
  {
    id: "lanche",
    nome: "Lanche",
    hora: "09:10",
    inicioMin: 9 * 60,
    icon: Apple,
    cor: "grass",
    nota: "Banana e bolo de cenoura.",
    detalhes: [{ icon: CircleCheck, texto: "Aceitação: comeu tudo" }],
  },
  {
    id: "atividade",
    nome: "Atividade",
    hora: "10:05",
    inicioMin: 10 * 60,
    icon: Palette,
    cor: "lilac",
    nota: "Pintura com guache no papel grande da parede.",
    detalhes: [{ icon: Camera, texto: "3 fotos no mural da turma" }],
  },
  {
    id: "almoco",
    nome: "Almoço",
    hora: "11:20",
    inicioMin: 11 * 60,
    icon: Utensils,
    cor: "sun",
    nota: "Arroz, feijão, frango e cenoura. Repetiu o feijão.",
    detalhes: [{ icon: CircleCheck, texto: "Aceitação: comeu bem" }],
  },
  {
    id: "soneca",
    nome: "Soneca",
    hora: "12:40",
    inicioMin: 12 * 60 + 30,
    icon: Moon,
    cor: "sky",
    nota: "Dormiu das 12h40 às 14h10, tranquila.",
    detalhes: [
      {
        icon: Pill,
        texto: "14:15 · Xarope 5 ml, conforme a receita",
        cuidado: true,
      },
    ],
  },
  {
    id: "saida",
    nome: "Saída",
    hora: "17:05",
    inicioMin: 16 * 60 + 30,
    icon: House,
    cor: "grass",
    nota: "Saiu com a vovó Lúcia. Até amanhã!",
    detalhes: [{ icon: ShieldCheck, texto: "Retirada por pessoa autorizada" }],
  },
];

const ABERTURA_MIN = 7 * 60;
const FECHAMENTO_MIN = 18 * 60;

export function momentoDaHora(data: Date): { indice: number; aberto: boolean } {
  const minutos = data.getHours() * 60 + data.getMinutes();
  const diaUtil = data.getDay() !== 0 && data.getDay() !== 6;
  const aberto = diaUtil && minutos >= ABERTURA_MIN && minutos < FECHAMENTO_MIN;
  if (!aberto) return { indice: 0, aberto: false };
  let indice = 0;
  MOMENTOS.forEach((m, i) => {
    if (minutos >= m.inicioMin) indice = i;
  });
  return { indice, aberto: true };
}

export function saudacao(data: Date): string {
  const h = data.getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}
