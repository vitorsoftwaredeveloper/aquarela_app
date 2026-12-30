import type { CriancaResponsavelFormData } from "@/schemas/crianca";
import type {
  CriancaCadastro,
  ResponsavelVinculo,
} from "@/types/criancaCadastro";
import { dataBrParaIso, isoParaDataBr } from "@/utils/data";
import { maskCPF, maskPhone, onlyDigits } from "@/utils/mascaras";

export const novoResponsavel = (podeRetirar: boolean): ResponsavelVinculo => ({
  nome: "",
  cpf: "",
  parentesco: "",
  telefone: "",
  email: "",
  podeRetirar,
});

export const MEDICACAO_VAZIA = {
  nome: "",
  dose: "",
  horario: "",
  observacao: "",
};

export function cadastroParaFormulario(
  cadastro: Partial<CriancaCadastro>,
  responsavelVazio: ResponsavelVinculo,
): CriancaResponsavelFormData {
  const { saude, responsaveis } = cadastro;
  return {
    nome: cadastro.nome ?? "",
    dataNascimento: isoParaDataBr(cadastro.dataNascimento ?? ""),
    responsaveis: responsaveis?.length
      ? responsaveis.map((r) => ({
          ...r,
          cpf: maskCPF(r.cpf ?? ""),
          telefone: maskPhone(r.telefone ?? ""),
          email: r.email ?? "",
        }))
      : [responsavelVazio],
    saude: {
      alergias: saude?.alergias ?? [],
      restricoesAlimentares: saude?.restricoesAlimentares ?? [],
      medicacoesContinuas: (saude?.medicacoesContinuas ?? []).map((m) => ({
        ...m,
        observacao: m.observacao ?? "",
      })),
      condicoesAtipicas: saude?.condicoesAtipicas ?? [],
      cuidadosEspeciais: saude?.cuidadosEspeciais ?? "",
      observacoes: saude?.observacoes ?? "",
    },
  };
}

export function formularioParaCadastro<T extends CriancaResponsavelFormData>(
  valores: T,
): T {
  return {
    ...valores,
    dataNascimento: dataBrParaIso(valores.dataNascimento),
    responsaveis: valores.responsaveis.map((r) => ({
      ...r,
      cpf: onlyDigits(r.cpf),
      telefone: onlyDigits(r.telefone),
    })),
  };
}
