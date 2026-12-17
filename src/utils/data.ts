export const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export const MESES_CURTO = MESES.map((mes) => mes.slice(0, 3));

export const anoAtual = (): number => new Date().getFullYear();

const doisDigitos = (valor: number): string => String(valor).padStart(2, "0");

function paraISO(data: Date): string {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

export const diaDoInstanteISO = (instante: string): string =>
  paraISO(new Date(instante));

export const hojeISO = (): string => paraISO(new Date());

export function diasAtrasISO(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() - dias);
  return paraISO(data);
}

export function agoraHHMM(): string {
  const agora = new Date();
  return `${doisDigitos(agora.getHours())}:${doisDigitos(agora.getMinutes())}`;
}

export function maskDataBr(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)]
    .filter(Boolean)
    .join("/");
}

export function dataBrParaIso(br: string): string {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(br ?? "");
  if (!partes) return "";
  const [, dia, mes, ano] = partes;
  const iso = `${ano}-${mes}-${dia}`;
  const data = new Date(Number(ano), Number(mes) - 1, Number(dia));
  return paraISO(data) === iso ? iso : "";
}

export function isoParaDataBr(iso: string): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  if (!partes) return "";
  const [, ano, mes, dia] = partes;
  return `${dia}/${mes}/${ano}`;
}

export function formatarDia(
  iso: string,
  formato?: Intl.DateTimeFormatOptions,
): string {
  const data = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString("pt-BR", formato);
}

export const formatarDiaMesAno = (iso: string): string =>
  formatarDia(iso, { day: "2-digit", month: "short", year: "numeric" });

export const formatarDiaEMes = (iso: string): string =>
  formatarDia(iso, { day: "2-digit", month: "long" });

export const formatarDiaDoInstante = (iso: string): string =>
  new Date(iso).toLocaleDateString("pt-BR");

export const formatarDataHora = (data: Date): string =>
  data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
