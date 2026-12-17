const reais = (casasDecimais: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: casasDecimais,
    maximumFractionDigits: casasDecimais,
  });

const COM_CENTAVOS = reais(2);
const SEM_CENTAVOS = reais(0);

export const formatBRL = (valor: number): string => COM_CENTAVOS.format(valor);

export const formatBRLCompacto = (valor: number): string =>
  SEM_CENTAVOS.format(valor);
