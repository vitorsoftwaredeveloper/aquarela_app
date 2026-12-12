"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";
import {
  mensagemEmail,
  normalizarEmail,
  pareceEmail,
  type TomMensagemEmail,
  type VerificacaoEmailApi,
} from "@/hooks/useVerificacaoEmail";
import styles from "./EmailStatus.module.css";

const ATRASO_VERIFICACAO_MS = 400;

const ICONE: Record<TomMensagemEmail, typeof CheckCircle2> = {
  ok: CheckCircle2,
  info: Info,
  erro: AlertCircle,
  neutro: Loader2,
};

export function EmailStatus({
  email,
  verificacao,
  ignorar = [],
}: {
  email: string | undefined | null;
  verificacao: VerificacaoEmailApi;
  ignorar?: (string | undefined | null)[];
}) {
  const normalizado = normalizarEmail(email);
  const ignorado = ignorar.some((item) => normalizarEmail(item) === normalizado);
  const valido = pareceEmail(normalizado) && !ignorado;
  const { verificar } = verificacao;

  useEffect(() => {
    if (!valido) return;
    const timer = setTimeout(() => {
      void verificar(normalizado);
    }, ATRASO_VERIFICACAO_MS);
    return () => clearTimeout(timer);
  }, [normalizado, valido, verificar]);

  const estado = valido ? verificacao.estadoDe(normalizado) : undefined;
  if (!estado) return null;

  const { tom, texto } = mensagemEmail(estado, verificacao.contexto);
  const Icone = estado.status === "ERRO" ? AlertCircle : ICONE[tom];

  return (
    <div className={`${styles.status} ${styles[tom]}`} role="status" aria-live="polite">
      <Icone
        size={15}
        className={estado.status === "VERIFICANDO" ? styles.girando : undefined}
        aria-hidden
      />
      <span>{texto}</span>
    </div>
  );
}
