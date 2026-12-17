"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { Input, Textarea } from "@/components";
import type { CriancaResponsavelFormData } from "@/schemas/crianca";
import { AdicionarBloco, Bloco } from "./Bloco";
import { CampoDeTags } from "./CampoDeTags";
import { MEDICACAO_VAZIA } from "./formulario";
import styles from "./cadastroCrianca.module.css";

export function CamposDeSaude() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<CriancaResponsavelFormData>();
  const medicacoes = useFieldArray({
    control,
    name: "saude.medicacoesContinuas",
  });

  return (
    <>
      <CampoDeTags
        name="saude.alergias"
        label="Alergias"
        placeholder="Ex.: amendoim — Enter para adicionar"
        destaque
        hint="Exibidas com destaque para professores e responsáveis."
      />
      <CampoDeTags
        name="saude.restricoesAlimentares"
        label="Restrições alimentares"
        placeholder="Ex.: sem lactose"
      />

      <div className={styles.campos}>
        <span className={styles.rotulo}>Medicações contínuas</span>
        {medicacoes.fields.map((campo, i) => {
          const erros = errors.saude?.medicacoesContinuas?.[i];
          return (
            <Bloco
              key={campo.id}
              titulo={`Medicação ${i + 1}`}
              onRemover={() => medicacoes.remove(i)}
            >
              <div className={styles.linha}>
                <Input
                  label="Medicamento"
                  placeholder="Ex.: Dipirona"
                  error={erros?.nome?.message}
                  {...register(`saude.medicacoesContinuas.${i}.nome`)}
                />
                <Input
                  label="Dose"
                  placeholder="Ex.: 10 gotas"
                  error={erros?.dose?.message}
                  {...register(`saude.medicacoesContinuas.${i}.dose`)}
                />
              </div>
              <div className={styles.linha}>
                <Input
                  label="Horário"
                  type="time"
                  error={erros?.horario?.message}
                  {...register(`saude.medicacoesContinuas.${i}.horario`)}
                />
                <Input
                  label="Observação (opcional)"
                  placeholder="Ex.: só se febre"
                  {...register(`saude.medicacoesContinuas.${i}.observacao`)}
                />
              </div>
            </Bloco>
          );
        })}
        <AdicionarBloco onClick={() => medicacoes.append(MEDICACAO_VAZIA)}>
          Adicionar medicação
        </AdicionarBloco>
      </div>

      <CampoDeTags
        name="saude.condicoesAtipicas"
        label="Condições atípicas (opcional)"
        placeholder="Ex.: TEA"
      />
      <Textarea
        label="Cuidados especiais (opcional)"
        rows={3}
        placeholder="Orientações para a equipe"
        {...register("saude.cuidadosEspeciais")}
      />
      <Textarea
        label="Observações (opcional)"
        rows={3}
        placeholder="Outras informações de saúde"
        {...register("saude.observacoes")}
      />
    </>
  );
}
