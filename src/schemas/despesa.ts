import * as yup from "yup";
import { dataBr, numero, texto } from "./campos";

export const despesaSchema = yup.object({
  descricao: texto("Informe a descrição", 3, "Descrição muito curta"),
  categoria: yup.string().required("Selecione a categoria"),
  valor: numero("Informe o valor").moreThan(0, "Valor deve ser maior que zero"),
  data: dataBr(),
});

export type DespesaFormData = yup.InferType<typeof despesaSchema>;
