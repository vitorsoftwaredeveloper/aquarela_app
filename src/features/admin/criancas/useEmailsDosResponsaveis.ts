"use client";

import { useWatch, type UseFormReturn } from "react-hook-form";
import {
  emailBloqueado,
  normalizarEmail,
  useVerificacaoEmail,
} from "@/hooks/useVerificacaoEmail";
import type { CriancaFormData } from "@/schemas/crianca";

export function useEmailsDosResponsaveis(
  { control, setError }: UseFormReturn<CriancaFormData>,
  jaVinculados: string[],
) {
  const verificacao = useVerificacaoEmail("responsavel");
  const responsaveis = useWatch({ control, name: "responsaveis" }) ?? [];
  const emails = responsaveis.map((r) => r?.email);

  const ehNovo = (email?: string) =>
    !jaVinculados.includes(normalizarEmail(email));

  const algumBloqueado = emails.some(
    (email) => ehNovo(email) && emailBloqueado(verificacao.estadoDe(email)),
  );

  function semRepetidos(): boolean {
    const primeiro = new Map<string, number>();
    let unicos = true;
    emails.forEach((email, i) => {
      const normalizado = normalizarEmail(email);
      if (!normalizado) return;
      const anterior = primeiro.get(normalizado);
      if (anterior === undefined) {
        primeiro.set(normalizado, i);
        return;
      }
      unicos = false;
      setError(`responsaveis.${i}.email`, {
        message: `E-mail repetido: já informado no Responsável ${anterior + 1}.`,
      });
    });
    return unicos;
  }

  async function validar(): Promise<boolean> {
    if (!semRepetidos()) return false;
    const estados = await verificacao.verificarTodos(
      emails.map((email) => (ehNovo(email) ? email : undefined)),
    );
    return !estados.some(emailBloqueado);
  }

  function marcarConflito(conflito: { email?: string; message: string }) {
    const indice = emails.findIndex(
      (email) => normalizarEmail(email) === normalizarEmail(conflito.email),
    );
    if (indice < 0) return false;
    setError(`responsaveis.${indice}.email`, { message: conflito.message });
    return true;
  }

  return {
    emails,
    jaVinculados,
    verificacao,
    ehNovo,
    algumBloqueado,
    validar,
    marcarConflito,
  };
}

export type EmailsDosResponsaveis = ReturnType<typeof useEmailsDosResponsaveis>;
