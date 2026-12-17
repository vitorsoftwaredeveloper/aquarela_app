import * as yup from "yup";
import { texto, textoOpcional, titulo } from "./campos";

export const avisoSchema = yup.object({
  titulo: titulo(),
  corpo: texto("Informe o texto", 5, "Texto muito curto"),
  turmaId: textoOpcional(),
});

export type AvisoFormData = yup.InferType<typeof avisoSchema>;
