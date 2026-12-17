import { inferirModo, valorDoDia } from "@/features/simulador/precos";
import type { PlanoConfig } from "@/types/configPrecos";

const DIAS_PADRAO = 20;
export const DIAS_MAXIMO = 31;

export const cobraPorDia = (plano: PlanoConfig): boolean =>
  inferirModo(plano.nome) === "dias";

export const mensalidadeDoPlano = (plano: PlanoConfig, dias: number): number =>
  cobraPorDia(plano) ? Math.round(valorDoDia(plano) * dias) : plano.valorMensal;

/**
 * Descobre qual plano (e, se "Diária…", quantos dias) gerou o valor salvo —
 * best-effort, já que o backend só guarda o valor final, não o plano de origem.
 */
export function detectarPlano(
  valor: number | undefined,
  planos: PlanoConfig[],
): { nome: string; dias: number } {
  const mensal = planos.find((p) => !cobraPorDia(p) && p.valorMensal === valor);
  if (mensal) return { nome: mensal.nome, dias: DIAS_PADRAO };

  for (const plano of planos.filter((p) => cobraPorDia(p))) {
    if (valorDoDia(plano) <= 0) continue;
    for (let dias = 1; dias <= DIAS_MAXIMO; dias++) {
      if (mensalidadeDoPlano(plano, dias) === valor) {
        return { nome: plano.nome, dias };
      }
    }
  }
  return { nome: "", dias: DIAS_PADRAO };
}
