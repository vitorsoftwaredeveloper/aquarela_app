import {
  Apple,
  BellRing,
  Moon,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { PlanoTipo } from "@/types/configPrecos";
import type { CorEva } from "@/features/rotina/momentos";

export const WHATSAPP_NUMERO = "5583987498532";

export const WHATSAPP_VISITA = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
  "Olá! Quero agendar uma visita à Aquarela Kids.",
)}`;

export const NAV_LINKS = [
  { label: "A rotina", href: "/#rotina" },
  { label: "Como você acompanha", href: "/#acompanhar" },
  { label: "Planos", href: "/#planos" },
  { label: "Visita", href: "/#visita" },
];

export interface Recurso {
  titulo: string;
  texto: string;
}

export const RECURSOS: Recurso[] = [
  {
    titulo: "Registrado na hora",
    texto:
      "A educadora marca refeição e aceitação, soneca, humor, fraldas, atividades e presença em poucos toques, durante o dia.",
  },
  {
    titulo: "Cuidados sempre em destaque",
    texto:
      "Alergias, medicações e intercorrências ficam no topo da agenda, com ícone e texto. Se algo acontece, você é avisado.",
  },
  {
    titulo: "Recados e mural de fotos",
    texto:
      "Comunicados da escola com anexos e fotos dos eventos da turma, publicadas só com a autorização de imagem da família.",
  },
  {
    titulo: "Mensalidade no PIX",
    texto:
      "Veja os meses pagos e em aberto e pague com QR code ou copia e cola, sem sair do app.",
  },
];

export interface LinhaAgenda {
  icon: LucideIcon;
  hora: string;
  titulo: string;
  detalhe: string;
  pin?: number;
}

export const AGENDA_EXEMPLO: LinhaAgenda[] = [
  {
    icon: Apple,
    hora: "09:10",
    titulo: "Lanche",
    detalhe: "Banana e bolo de cenoura · comeu tudo",
    pin: 1,
  },
  {
    icon: Utensils,
    hora: "11:20",
    titulo: "Almoço",
    detalhe: "Repetiu o feijão · comeu bem",
  },
  {
    icon: Moon,
    hora: "12:40",
    titulo: "Soneca",
    detalhe: "Dormiu 1h30, tranquila",
  },
  {
    icon: BellRing,
    hora: "15:10",
    titulo: "Recado da turma",
    detalhe: "Sexta tem piquenique: mandar toalhinha",
    pin: 3,
  },
];

export const PASSOS_VISITA: { cor: CorEva; titulo: string; texto: string }[] = [
  {
    cor: "sky",
    titulo: "Mande um oi",
    texto: "Pelo WhatsApp, a gente combina o melhor dia e horário.",
  },
  {
    cor: "grass",
    titulo: "Conheça a escola",
    texto: "Veja as salas, a rotina e converse com as educadoras.",
  },
  {
    cor: "lilac",
    titulo: "Matrícula com apoio",
    texto: "A gente cuida da papelada e cria o acesso da família no app.",
  },
];

export const FEATURE_ITEMS: Record<PlanoTipo, string[]> = {
  integral: [
    "Até 10h por dia",
    "Todas as refeições",
    "Agenda, fotos e recados",
    "Mensalidade no PIX",
  ],
  meioPeriodo: [
    "4h por dia",
    "Agenda diária e fotos",
    "Recados da escola",
    "Mensalidade no PIX",
  ],
};

export const CONTATOS = [
  { label: "WhatsApp (83) 9 8749-8532", href: WHATSAPP_VISITA },
  {
    label: "Instagram @bercarioquarelakids",
    href: "https://www.instagram.com/bercarioquarelakids/",
  },
  {
    label: "aquarela.kidshappy@gmail.com",
    href: "mailto:aquarela.kidshappy@gmail.com",
  },
];
