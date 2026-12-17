import * as yup from "yup";
import type { PlanoTipo } from "@/types/configPrecos";
import { nome, numero } from "./campos";

const NAO_NEGATIVO = "Não pode ser negativo";

const descontoSchema = yup.object({
  meses: numero("Informe os meses").min(1, "Mínimo 1 mês"),
  percentual: numero("Informe o %", "Informe o percentual")
    .min(0, "Mínimo 0")
    .max(100, "Máximo 100"),
});

const planoSchema = yup.object({
  nome: nome(2),
  tipo: yup
    .mixed<PlanoTipo>()
    .oneOf(["integral", "meioPeriodo"], "Selecione o tipo")
    .required("Selecione o tipo"),
  valorMensal: numero("Informe um valor", "Informe o valor mensal").min(
    0,
    NAO_NEGATIVO,
  ),
  valorDiario: yup
    .number()
    .transform((valor) => (Number.isNaN(valor) ? undefined : valor))
    .min(0, NAO_NEGATIVO)
    .optional(),
  descontos: yup.array().of(descontoSchema).optional(),
});

export const configPrecosSchema = yup.object({
  planos: yup
    .array()
    .min(1, "Cadastre ao menos um plano")
    .of(planoSchema)
    .required(),
  inadimplencia: yup
    .object({
      diasCarencia: numero("Informe os dias", "Informe os dias de carência")
        .integer("Use dias inteiros")
        .min(0, NAO_NEGATIVO)
        .max(365, "Máximo 365"),
    })
    .required(),
});

export type ConfigPrecosFormData = yup.InferType<typeof configPrecosSchema>;
