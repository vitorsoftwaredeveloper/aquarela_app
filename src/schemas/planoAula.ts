import * as yup from "yup";
import { dataBr, listaDeTextos, texto, titulo } from "./campos";

export const planoAulaSchema = yup.object({
  titulo: titulo(),
  descricao: texto("Informe a descrição", 3, "Descrição muito curta"),
  data: dataBr(),
  objetivos: listaDeTextos(),
  materiais: listaDeTextos(),
});

export type PlanoAulaFormData = yup.InferType<typeof planoAulaSchema>;
