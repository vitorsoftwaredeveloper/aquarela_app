import * as yup from "yup";
import { ROLES, type Role } from "@/types/user";
import { email, nome, senha, textoOpcional } from "./campos";

export const usuarioSchema = yup.object({
  nome: nome(2),
  email: email(),
  telefone: textoOpcional(),
  papel: yup
    .mixed<Role>()
    .oneOf(ROLES, "Selecione um papel")
    .required("Selecione um papel"),
});

export type UsuarioFormData = yup.InferType<typeof usuarioSchema>;

export const redefinirSenhaSchema = yup.object({
  novaSenha: senha("Informe a nova senha"),
  confirmarSenha: yup
    .string()
    .required("Confirme a nova senha")
    .oneOf([yup.ref("novaSenha")], "As senhas não coincidem"),
});

export type RedefinirSenhaFormData = yup.InferType<typeof redefinirSenhaSchema>;
