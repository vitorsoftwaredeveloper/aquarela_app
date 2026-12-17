import * as yup from "yup";
import { dataBr, titulo } from "./campos";

export const eventoSchema = yup.object({
  titulo: titulo(),
  descricao: yup.string().optional(),
  data: dataBr(),
});

export type EventoFormData = yup.InferType<typeof eventoSchema>;
