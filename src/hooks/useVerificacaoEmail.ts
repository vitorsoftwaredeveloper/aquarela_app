"use client";

import { useCallback, useMemo, useState } from "react";
import { UsuariosService } from "@/services/usuarios";
import type { ContextoEmail, VerificacaoEmail } from "@/types/usuario";
import type { Role } from "@/types/user";

type EstadoEmail = VerificacaoEmail | { status: "VERIFICANDO" | "ERRO" };

type EmailInformado = string | undefined | null;

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizarEmail = (email: EmailInformado): string =>
  (email ?? "").trim().toLowerCase();

export const pareceEmail = (email: string): boolean =>
  FORMATO_EMAIL.test(email);

export const emailBloqueado = (estado: EstadoEmail | undefined): boolean =>
  estado?.status === "EM_USO";

const PAPEL_NO_TEXTO: Record<Role, string> = {
  admin: "administrador",
  coordenacao: "coordenador",
  professor: "professor",
  responsavel: "responsável",
};

export type TomMensagemEmail = "ok" | "info" | "erro" | "neutro";

export function mensagemEmail(
  estado: EstadoEmail,
  contexto: ContextoEmail,
): { tom: TomMensagemEmail; texto: string } {
  switch (estado.status) {
    case "VERIFICANDO":
      return { tom: "neutro", texto: "Verificando e-mail…" };
    case "LIVRE":
      return {
        tom: "ok",
        texto:
          contexto === "responsavel"
            ? "E-mail disponível — o acesso será criado ao salvar."
            : "E-mail disponível.",
      };
    case "RESPONSAVEL_EXISTENTE":
      return {
        tom: "info",
        texto: `Responsável já cadastrado${estado.nome ? `: ${estado.nome}` : ""}. A criança será vinculada a esse acesso.`,
      };
    case "EM_USO":
      return {
        tom: "erro",
        texto: estado.papel
          ? `E-mail já usado por um ${PAPEL_NO_TEXTO[estado.papel]}. Use outro e-mail.`
          : "E-mail já está em uso. Use outro e-mail.",
      };
    case "ERRO":
      return {
        tom: "neutro",
        texto:
          "Não foi possível verificar o e-mail agora. Ele será validado ao salvar.",
      };
  }
}

const resultadoDefinitivo = (estado: EstadoEmail | undefined): boolean =>
  !!estado && estado.status !== "ERRO" && estado.status !== "VERIFICANDO";

export function criarVerificadorEmail(
  consultar: (email: string) => Promise<VerificacaoEmail>,
  aoMudar: (estados: Record<string, EstadoEmail>) => void,
) {
  let estados: Record<string, EstadoEmail> = {};
  const pendentes = new Map<string, Promise<EstadoEmail>>();

  const gravar = (email: string, estado: EstadoEmail) => {
    estados = { ...estados, [email]: estado };
    aoMudar(estados);
  };

  const verificar = async (
    emailBruto: EmailInformado,
  ): Promise<EstadoEmail | undefined> => {
    const email = normalizarEmail(emailBruto);
    if (!pareceEmail(email)) return undefined;

    if (resultadoDefinitivo(estados[email])) return estados[email];

    const emAndamento = pendentes.get(email);
    if (emAndamento) return emAndamento;

    gravar(email, { status: "VERIFICANDO" });
    const consulta = consultar(email)
      .then((resultado): EstadoEmail => resultado)
      .catch((): EstadoEmail => ({ status: "ERRO" }))
      .then((estado) => {
        pendentes.delete(email);
        gravar(email, estado);
        return estado;
      });
    pendentes.set(email, consulta);
    return consulta;
  };

  const verificarTodos = (emails: EmailInformado[]) =>
    Promise.all(emails.map(verificar));

  return { verificar, verificarTodos };
}

export interface VerificacaoEmailApi {
  contexto: ContextoEmail;
  estadoDe: (email: EmailInformado) => EstadoEmail | undefined;
  verificar: (email: EmailInformado) => Promise<EstadoEmail | undefined>;
  verificarTodos: (
    emails: EmailInformado[],
  ) => Promise<(EstadoEmail | undefined)[]>;
}

export function useVerificacaoEmail(
  contexto: ContextoEmail,
): VerificacaoEmailApi {
  const [estados, setEstados] = useState<Record<string, EstadoEmail>>({});

  const { verificar, verificarTodos } = useMemo(
    () =>
      criarVerificadorEmail(
        (email) => UsuariosService.verificarEmail(email, contexto),
        setEstados,
      ),
    [contexto],
  );

  const estadoDe = useCallback(
    (email: EmailInformado) => estados[normalizarEmail(email)],
    [estados],
  );

  return { contexto, estadoDe, verificar, verificarTodos };
}
