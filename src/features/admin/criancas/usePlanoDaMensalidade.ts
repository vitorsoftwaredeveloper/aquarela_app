"use client";

import { useState } from "react";
import type { UseFormSetValue } from "react-hook-form";
import type { CriancaFormData } from "@/schemas/crianca";
import type { PlanoConfig } from "@/types/configPrecos";
import type { FinanceiroCrianca } from "@/types/criancaCadastro";
import {
  detectarPlano,
  DIAS_MAXIMO,
  mensalidadeDoPlano,
} from "./planoDaMensalidade";

/**
 * `configPrecos` é singleton no backend (`_id` sempre "singleton") — não há
 * um id por plano. `financeiro.planoId` só marca "veio de um plano fixo"
 * (presente) vs. "valor personalizado" (ausente); ver docs/03-Backend §7.
 */
const PLANO_FIXO_ID = "singleton";

type Modo = "plano" | "livre";

interface Escolha {
  nome: string;
  dias: number;
}

export function usePlanoDaMensalidade(
  planos: PlanoConfig[],
  salvo: FinanceiroCrianca | undefined,
  setValue: UseFormSetValue<CriancaFormData>,
) {
  const [escolha, setEscolha] = useState<Escolha | null>(null);
  const [modoEscolhido, setModoEscolhido] = useState<Modo | null>(null);

  const detectado = detectarPlano(salvo?.valorMensalidade, planos);
  const { nome, dias } = escolha ?? detectado;
  const valorCombinado = !!salvo && !salvo.planoId && !detectado.nome;
  const modo = modoEscolhido ?? (valorCombinado ? "livre" : "plano");

  function aplicar(proxima: Escolha) {
    setEscolha(proxima);
    const plano = planos.find((p) => p.nome === proxima.nome);
    if (!plano) return;
    setValue(
      "financeiro.valorMensalidade",
      mensalidadeDoPlano(plano, proxima.dias),
      { shouldValidate: true },
    );
  }

  function selecionar(proximo: string) {
    setValue("financeiro.planoId", PLANO_FIXO_ID);
    aplicar({ nome: proximo, dias });
  }

  function alterarDias(proximos: number) {
    const validos = Math.max(
      1,
      Math.min(DIAS_MAXIMO, Math.floor(proximos) || 1),
    );
    aplicar({ nome, dias: validos });
  }

  function trocarModo(proximo: Modo) {
    setModoEscolhido(proximo);
    if (proximo === "livre") {
      setValue("financeiro.planoId", undefined);
      return;
    }
    const plano = nome || planos[0]?.nome;
    if (plano) selecionar(plano);
  }

  return {
    modo,
    dias,
    plano: planos.find((p) => p.nome === nome),
    selecionar,
    alterarDias,
    trocarModo,
  };
}

export type PlanoDaMensalidade = ReturnType<typeof usePlanoDaMensalidade>;
