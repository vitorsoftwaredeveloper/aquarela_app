"use client";

import type { ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import { CampoMascarado, Input, Select } from "@/components";
import type { CriancaResponsavelFormData } from "@/schemas/crianca";
import { PARENTESCOS } from "@/types/criancaCadastro";
import styles from "./cadastroCrianca.module.css";

const OPCOES_DE_PARENTESCO = PARENTESCOS.map((p) => ({ value: p, label: p }));

export function CamposDoResponsavel({
  indice,
  email,
}: {
  indice: number;
  email: ReactNode;
}) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<CriancaResponsavelFormData>();
  const erros = errors.responsaveis?.[indice];

  return (
    <>
      <Input
        label="Nome"
        placeholder="Nome completo"
        error={erros?.nome?.message}
        {...register(`responsaveis.${indice}.nome`)}
      />
      <div className={styles.linha}>
        <CampoMascarado
          control={control}
          name={`responsaveis.${indice}.cpf`}
          mascara="cpf"
        />
        <Select
          label="Parentesco"
          placeholder="Selecione"
          options={OPCOES_DE_PARENTESCO}
          error={erros?.parentesco?.message}
          {...register(`responsaveis.${indice}.parentesco`)}
        />
      </div>
      <div className={styles.linha}>
        <CampoMascarado
          control={control}
          name={`responsaveis.${indice}.telefone`}
          mascara="telefone"
        />
        {email}
      </div>
    </>
  );
}
