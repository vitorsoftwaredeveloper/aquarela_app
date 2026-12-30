"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { EmailStatus, Input } from "@/components";
import { AdicionarBloco, Bloco } from "@/features/cadastroCrianca/Bloco";
import { CamposDoResponsavel } from "@/features/cadastroCrianca/CamposDoResponsavel";
import { novoResponsavel } from "@/features/cadastroCrianca/formulario";
import campos from "@/features/cadastroCrianca/cadastroCrianca.module.css";
import { emailObrigatorio, type CriancaFormData } from "@/schemas/crianca";
import { Etapa } from "./Etapa";
import type { EmailsDosResponsaveis } from "./useEmailsDosResponsaveis";
import styles from "./criancas.module.css";

export function EtapaResponsaveis({
  emails,
}: {
  emails: EmailsDosResponsaveis;
}) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<CriancaFormData>();
  const responsaveis = useFieldArray({ control, name: "responsaveis" });
  const erroDaLista = errors.responsaveis?.message;

  return (
    <Etapa
      titulo="Responsáveis"
      dica="Quem acompanha a criança no app e quem pode retirá-la na escola."
    >
      {responsaveis.fields.map((campo, i) => (
        <Bloco
          key={campo.id}
          titulo={`Responsável ${i + 1}`}
          onRemover={
            responsaveis.fields.length > 1
              ? () => responsaveis.remove(i)
              : undefined
          }
        >
          <CamposDoResponsavel
            indice={i}
            email={
              <div>
                <Input
                  label={
                    emailObrigatorio(i, campo.usuarioId)
                      ? "E-mail (acesso ao app)"
                      : "E-mail (opcional, dá acesso ao app)"
                  }
                  type="email"
                  placeholder="responsavel@email.com"
                  error={errors.responsaveis?.[i]?.email?.message}
                  {...register(`responsaveis.${i}.email`, {
                    onBlur: (e) => {
                      if (emails.ehNovo(e.target.value)) {
                        void emails.verificacao.verificar(e.target.value);
                      }
                    },
                  })}
                />
                <EmailStatus
                  email={emails.emails[i]}
                  verificacao={emails.verificacao}
                  ignorar={emails.jaVinculados}
                />
              </div>
            }
          />
          <label className={campos.check}>
            <input
              type="checkbox"
              {...register(`responsaveis.${i}.podeRetirar`)}
            />
            Pode retirar a criança na escola
          </label>
        </Bloco>
      ))}
      {typeof erroDaLista === "string" && (
        <span className={styles.erroDaLista}>{erroDaLista}</span>
      )}
      <AdicionarBloco
        onClick={() => responsaveis.append(novoResponsavel(true))}
      >
        Adicionar responsável
      </AdicionarBloco>
    </Etapa>
  );
}
