import * as yup from "yup";
import { cpf, email, nome, texto, textoApagavel } from "./campos";

export const professorSchema = yup.object({
  nome: nome(3),
  cpf: cpf(),
  telefone: texto("Informe o telefone", 8, "Telefone inválido"),
  email: email(),
  formacao: textoApagavel(),
});

export type ProfessorFormData = yup.InferType<typeof professorSchema>;

export const editProfessorSchema = professorSchema.omit(["cpf"]);

export type EditProfessorFormData = yup.InferType<typeof editProfessorSchema>;

export const meuCadastroProfessorSchema = editProfessorSchema.omit(["email"]);

export type MeuCadastroProfessorFormData = yup.InferType<
  typeof meuCadastroProfessorSchema
>;
