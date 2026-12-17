"use client";

import type { ReactNode } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button, Input, Select } from "@/components";
import campos from "@/features/cadastroCrianca/cadastroCrianca.module.css";
import { valorDoDia } from "@/features/simulador/precos";
import type { CriancaFormData } from "@/schemas/crianca";
import type { PlanoConfig } from "@/types/configPrecos";
import { formatBRL } from "@/utils/moeda";
import { Etapa } from "./Etapa";
import { cobraPorDia, DIAS_MAXIMO } from "./planoDaMensalidade";
import type { PlanoDaMensalidade } from "./usePlanoDaMensalidade";
import styles from "./criancas.module.css";

const MODOS = [
  { value: "plano", label: "Plano fixo" },
  { value: "livre", label: "Valor personalizado" },
] as const;

const rotuloDoPlano = (plano: PlanoConfig): string =>
  cobraPorDia(plano)
    ? `${plano.nome} — ${formatBRL(valorDoDia(plano))}/dia`
    : `${plano.nome} — ${formatBRL(plano.valorMensal)}/mês`;

export function EtapaFinanceiro({
  planos,
  carregandoPlanos,
  mensalidade,
  turmaNome,
  children,
}: {
  planos: PlanoConfig[];
  carregandoPlanos: boolean;
  mensalidade: PlanoDaMensalidade;
  turmaNome?: string;
  children: ReactNode;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext<CriancaFormData>();
  const { modo, plano, dias } = mensalidade;
  const erroDoValor = errors.financeiro?.valorMensalidade?.message;

  const vencimento = (
    <Input
      label="Dia do vencimento"
      type="number"
      min={1}
      max={28}
      placeholder="5"
      error={errors.financeiro?.diaVencimento?.message}
      {...register("financeiro.diaVencimento", { valueAsNumber: true })}
    />
  );
  const escolhaDoPlano = (
    <Select
      label="Plano"
      placeholder={
        carregandoPlanos ? "Carregando planos…" : "Selecione o plano"
      }
      options={planos.map((p) => ({ value: p.nome, label: rotuloDoPlano(p) }))}
      disabled={carregandoPlanos}
      error={erroDoValor}
      value={plano?.nome ?? ""}
      onChange={(e) => mensalidade.selecionar(e.target.value)}
    />
  );
  const porDia = modo === "plano" && !!plano && cobraPorDia(plano);

  return (
    <Etapa
      titulo="Financeiro"
      dica="Valor e vencimento usados para gerar as mensalidades."
    >
      <div role="tablist" className={styles.modos}>
        {MODOS.map(({ value, label }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            role="tab"
            variant={modo === value ? "primary" : "secondary"}
            aria-selected={modo === value}
            onClick={() => mensalidade.trocarModo(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      {porDia && escolhaDoPlano}
      <div className={campos.linha}>
        {modo === "livre" ? (
          <Input
            key="valor"
            label="Valor mensal (R$)"
            type="number"
            step="0.01"
            min={0}
            placeholder="Ex.: 1200"
            error={erroDoValor}
            {...register("financeiro.valorMensalidade", {
              valueAsNumber: true,
            })}
          />
        ) : porDia ? (
          <Input
            key="dias"
            label="Dias contratados por mês"
            type="number"
            min={1}
            max={DIAS_MAXIMO}
            value={dias}
            onChange={(e) => mensalidade.alterarDias(Number(e.target.value))}
          />
        ) : (
          escolhaDoPlano
        )}
        {vencimento}
      </div>

      <Resumo mensalidade={mensalidade} turmaNome={turmaNome} />
      {children}
    </Etapa>
  );
}

function descreverPlano({
  modo,
  plano,
  dias,
}: PlanoDaMensalidade): string | null {
  if (modo === "livre") return "Valor personalizado (acordo fechado)";
  if (!plano) return null;
  return cobraPorDia(plano) ? `${plano.nome} — ${dias} dias/mês` : plano.nome;
}

function Resumo({
  mensalidade,
  turmaNome,
}: {
  mensalidade: PlanoDaMensalidade;
  turmaNome?: string;
}) {
  const { control } = useFormContext<CriancaFormData>();
  const { nome, responsaveis, saude, financeiro } = useWatch({ control });
  const plano = descreverPlano(mensalidade);
  const valor = financeiro?.valorMensalidade;

  const linhas = [
    ["Criança", nome],
    ["Turma", turmaNome],
    ["Responsáveis", String(responsaveis?.filter((r) => r.nome).length ?? 0)],
    ["Alergias", saude?.alergias?.join(", ") || "nenhuma"],
    [
      "Plano",
      plano && `${plano} · vence dia ${financeiro?.diaVencimento || "—"}`,
    ],
    [
      "Total mensal",
      Number.isFinite(valor) ? formatBRL(valor as number) : null,
    ],
  ];

  return (
    <div className={styles.summary}>
      {linhas.map(([rotulo, texto]) => (
        <div key={rotulo} className={styles.summaryRow}>
          <span className={styles.summaryKey}>{rotulo}</span>
          <span className={styles.summaryVal}>{texto || "—"}</span>
        </div>
      ))}
    </div>
  );
}
