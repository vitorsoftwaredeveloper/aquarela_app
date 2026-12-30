import * as yup from "yup";
import { idadeEmAnos } from "@/types/criancaCadastro";
import { dataBrParaIso } from "@/utils/data";
import {
  cpf,
  dataBr,
  listaDeTextos,
  nome,
  numero,
  textoOpcional,
} from "./campos";

const responsavelSchema = yup.object({
  usuarioId: yup.string().optional(),
  nome: yup.string().required("Informe o nome"),
  cpf: cpf("Informe o CPF do responsável"),
  parentesco: yup.string().required("Informe o parentesco"),
  telefone: yup.string().required("Informe o telefone"),
  email: textoOpcional().email("E-mail inválido"),
  podeRetirar: yup.boolean().default(false),
});

const medicacaoSchema = yup.object({
  nome: yup.string().required("Informe o medicamento"),
  dose: yup.string().required("Informe a dose"),
  horario: yup.string().required("Informe o horário"),
  observacao: yup.string().default(""),
});

export const emailObrigatorio = (indice: number, usuarioId?: string) =>
  indice === 0 || !!usuarioId;

const IDADE_MAXIMA = 12;

export const criancaSchema = yup.object({
  nome: nome(2, "Informe o nome da criança"),
  dataNascimento: dataBr("Informe a data de nascimento").test(
    "faixa",
    `Idade fora da faixa atendida (0 a ${IDADE_MAXIMA} anos)`,
    (valor) => {
      const anos = idadeEmAnos(dataBrParaIso(valor ?? ""));
      return anos !== null && anos >= 0 && anos <= IDADE_MAXIMA;
    },
  ),
  cpf: cpf("Informe o CPF da criança"),
  turmaId: yup.string().required("Selecione a turma"),
  responsaveis: yup
    .array()
    .of(responsavelSchema)
    .min(1, "Cadastre ao menos um responsável")
    .required()
    .test("emails-obrigatorios", (responsaveis, contexto) => {
      const faltando = (responsaveis ?? []).flatMap((r, indice) =>
        !r.email && emailObrigatorio(indice, r.usuarioId)
          ? [
              contexto.createError({
                path: `${contexto.path}[${indice}].email`,
                message: "Informe o e-mail",
              }),
            ]
          : [],
      );
      return faltando.length === 0 || new yup.ValidationError(faltando);
    }),
  saude: yup.object({
    alergias: listaDeTextos(),
    restricoesAlimentares: listaDeTextos(),
    medicacoesContinuas: yup.array().of(medicacaoSchema).default([]),
    condicoesAtipicas: listaDeTextos(),
    cuidadosEspeciais: yup.string().default(""),
    observacoes: yup.string().default(""),
  }),
  financeiro: yup.object({
    planoId: yup.string().optional(),
    valorMensalidade: numero("Informe o valor da mensalidade").min(
      0,
      "Valor inválido",
    ),
    diaVencimento: numero("Informe o dia de vencimento")
      .integer("Use um dia inteiro")
      .min(1, "Entre 1 e 28")
      .max(28, "Entre 1 e 28"),
  }),
});

export type CriancaFormData = yup.InferType<typeof criancaSchema>;

/**
 * Edição pelo responsável: sem `cpf`/`turmaId` (o PUT rejeita) e sem
 * `financeiro` (403 — só o admin muda mensalidade).
 */
export const criancaResponsavelSchema = criancaSchema.omit([
  "cpf",
  "turmaId",
  "financeiro",
]);

export type CriancaResponsavelFormData = yup.InferType<
  typeof criancaResponsavelSchema
>;

export const STEP_FIELDS = [
  ["nome", "dataNascimento", "cpf", "turmaId"],
  ["responsaveis"],
  ["saude"],
  ["financeiro"],
] as const;

export const STEP_LABELS = [
  "Identificação",
  "Responsáveis",
  "Saúde",
  "Financeiro",
];
