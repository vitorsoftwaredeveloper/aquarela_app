import { anoAtual } from "@/utils/data";

export type StatusMensalidade = "pago" | "aberto" | "atrasado";

export interface Mensalidade {
  _id: string;
  criancaId: string;
  ano: number;
  mes: number; // 1-12
  mesLabel: string; // "Julho"
  mesShort: string; // "Jul"
  valor: number;
  status: StatusMensalidade;
  /** ISO date — setado quando a mensalidade passou da carência configurada (Épico J). */
  inadimplenteDesde?: string;
  updatedAt?: string;
  pagamento?: {
    metodo: "pix" | "dinheiro";
    pagoEm?: string;
    txid: string;
    valor: number;
  };
}

/** Cobrança PIX gerada para uma mensalidade. */
export interface Pagamento {
  txid: string;
  pixCopiaECola: string;
  qrBase64?: string;
  status: "pendente" | "pago" | "expirado";
}

export const nomeDaCompetencia = ({
  mesLabel,
  ano,
}: Pick<Mensalidade, "mesLabel" | "ano">): string =>
  ano === anoAtual() ? mesLabel : `${mesLabel}/${ano}`;
