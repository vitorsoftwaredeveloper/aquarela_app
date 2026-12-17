import {
  idadeEmAnos,
  type MedicacaoContinua,
  type SaudeCrianca,
} from "./criancaCadastro";

export interface Crianca {
  _id: string;
  nome: string;
  dataNascimento?: string;
  cpf?: string;
  fotoUrl?: string;
  turmaId?: string;
  turmaNome?: string;
  saude?: Partial<SaudeCrianca>;
  /** Separado do consentimento LGPD — controla se a criança pode aparecer no mural de fotos. */
  consentimentoImagem?: { aceito: boolean; aceitoEm: string };
}

const AVATAR_PALETTE = [
  "#F6D9C0",
  "#CDE7F5",
  "#EAD9F6",
  "#D9F0DA",
  "#F6E0EA",
  "#FBE7B8",
];

/** Sorteia uma cor de fundo por criança (embaralha a paleta a cada chamada — ex.: a cada login). */
export function sortearCoresAvatar(ids: string[]): Record<string, string> {
  const cores = [...AVATAR_PALETTE];
  for (let i = cores.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cores[i], cores[j]] = [cores[j], cores[i]];
  }
  const mapa: Record<string, string> = {};
  ids.forEach((id, i) => {
    mapa[id] = cores[i % cores.length];
  });
  return mapa;
}

const descreverMedicacao = ({
  nome,
  dose,
  horario,
  observacao,
}: MedicacaoContinua): string =>
  [horario, nome, dose, observacao && `(${observacao})`]
    .filter(Boolean)
    .join(" ");

export interface Cuidados {
  alergias: string[];
  medicacoes: string[];
}

export function cuidadosDe(c?: Crianca | null): Cuidados | null {
  const alergias = c?.saude?.alergias ?? [];
  const medicacoes = (c?.saude?.medicacoesContinuas ?? []).map(
    descreverMedicacao,
  );
  return alergias.length || medicacoes.length ? { alergias, medicacoes } : null;
}

export function linhaCuidados({ alergias, medicacoes }: Cuidados): string {
  return [
    alergias.length && `Alergia: ${alergias.join(", ")}`,
    medicacoes.join(" · "),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function idadeLabel(c: Crianca): string | null {
  const idade = idadeEmAnos(c.dataNascimento ?? "");
  return idade === null ? null : `${idade} ${idade === 1 ? "ano" : "anos"}`;
}

export function turmaEIdade(c: Crianca): string {
  return [c.turmaNome && `Turma ${c.turmaNome}`, idadeLabel(c)]
    .filter(Boolean)
    .join(" · ");
}
