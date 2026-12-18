import * as yup from "yup";
import { nome, numero, textoApagavel } from "./campos";

const idade = (faltando: string) =>
  numero(faltando).integer("Use anos inteiros").max(12, "Máximo 12");

export const turmaSchema = yup.object({
  nome: nome(2),
  descricao: textoApagavel(),
  idadeMin: idade("Informe a idade mínima").min(0, "Mínimo 0"),
  idadeMax: idade("Informe a idade máxima").min(
    yup.ref("idadeMin"),
    "Deve ser ≥ idade mínima",
  ),
  professorIds: yup
    .array()
    .of(yup.string().required())
    .min(1, "Selecione ao menos uma professora")
    .required("Selecione ao menos uma professora"),
});

export type TurmaFormData = yup.InferType<typeof turmaSchema>;
