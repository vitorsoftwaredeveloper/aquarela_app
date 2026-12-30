import type { CriancaCadastro } from "@/types/criancaCadastro";

export interface Aniversariante {
  id: string;
  nome: string;
  dia: number;
}

export const aniversariantesDoMes = (
  criancas: Pick<CriancaCadastro, "_id" | "nome" | "dataNascimento">[],
  hoje: string,
): Aniversariante[] =>
  criancas
    .filter((c) => c.dataNascimento?.slice(5, 7) === hoje.slice(5, 7))
    .map((c) => ({
      id: c._id,
      nome: c.nome,
      dia: Number(c.dataNascimento.slice(8, 10)),
    }))
    .sort((a, b) => a.dia - b.dia || a.nome.localeCompare(b.nome, "pt-BR"));

export function diasDoCalendario(hoje: string): (number | null)[] {
  const [ano, mes] = hoje.split("-").map(Number);
  const vaziosNoInicio = new Date(ano, mes - 1, 1).getDay();
  const totalDeDias = new Date(ano, mes, 0).getDate();
  return [
    ...Array.from({ length: vaziosNoInicio }, () => null),
    ...Array.from({ length: totalDeDias }, (_, i) => i + 1),
  ];
}
