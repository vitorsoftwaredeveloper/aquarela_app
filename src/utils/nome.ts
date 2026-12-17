const palavras = (nome?: string): string[] =>
  (nome ?? "").trim().split(/\s+/).filter(Boolean);

export const primeiroNome = (nome?: string): string => palavras(nome)[0] ?? "";

export function iniciaisNome(nome: string): string {
  const partes = palavras(nome);
  if (partes.length === 0) return "";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}
