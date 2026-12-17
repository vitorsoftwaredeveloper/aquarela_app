import * as yup from "yup";
import { email, senha } from "./campos";

const emailDeAcesso = email("Informe seu e-mail");

export const loginSchema = yup.object({
  email: emailDeAcesso,
  password: yup.string().required("Informe sua senha"),
});

export type LoginFormData = yup.InferType<typeof loginSchema>;

export const newPasswordSchema = yup.object({
  password: senha("Crie uma senha"),
  confirm: yup
    .string()
    .required("Confirme a senha")
    .oneOf([yup.ref("password")], "As senhas não conferem"),
});

export type NewPasswordFormData = yup.InferType<typeof newPasswordSchema>;

export const forgotRequestSchema = loginSchema.pick(["email"]);

export type ForgotRequestFormData = yup.InferType<typeof forgotRequestSchema>;
