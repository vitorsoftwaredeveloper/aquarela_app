import * as yup from "yup";
import { dataBrParaIso } from "@/utils/data";
import { isValidCPF } from "@/utils/mascaras";

export const texto = (obrigatorio: string, min: number, curto: string) =>
  yup.string().required(obrigatorio).min(min, curto);

export const textoOpcional = () =>
  yup
    .string()
    .optional()
    .transform((valor) => (valor === "" ? undefined : valor));

export const textoApagavel = () =>
  yup
    .string()
    .nullable()
    .optional()
    .transform((valor) => (valor === "" ? null : valor));

export const nome = (min: number, obrigatorio = "Informe o nome") =>
  texto(obrigatorio, min, "Nome muito curto");

export const titulo = () => texto("Informe o título", 3, "Título muito curto");

export const email = (obrigatorio = "Informe o e-mail") =>
  yup.string().required(obrigatorio).email("E-mail inválido");

export const cpf = (obrigatorio = "Informe o CPF") =>
  yup
    .string()
    .required(obrigatorio)
    .test("cpf", "CPF inválido", (valor) => isValidCPF(valor ?? ""));

export const dataBr = (obrigatorio = "Informe a data") =>
  yup
    .string()
    .required(obrigatorio)
    .test(
      "formato",
      "Data inválida (dd/mm/aaaa)",
      (valor) => !!dataBrParaIso(valor ?? ""),
    );

export const numero = (faltando: string, obrigatorio = faltando) =>
  yup.number().typeError(faltando).required(obrigatorio);

export const senha = (obrigatorio: string) =>
  texto(obrigatorio, 8, "Mínimo de 8 caracteres");

export const listaDeTextos = () =>
  yup.array().of(yup.string().required()).default([]);
