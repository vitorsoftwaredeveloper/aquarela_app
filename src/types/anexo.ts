export type EscopoAnexo = "mensagem" | "agenda" | "mural";

export interface AnexoUploadUrl {
  key: string;
  uploadUrl: string;
  expiraEm: number;
}

export interface AnexoReferencia {
  key: string;
  nome: string;
  contentType: string;
  tamanho: number;
}

export interface AnexoComUrl extends AnexoReferencia {
  url?: string;
}

export const ANEXO_TIPOS_PERMITIDOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export const ANEXO_TAMANHO_MAXIMO_BYTES = 10 * 1024 * 1024;
