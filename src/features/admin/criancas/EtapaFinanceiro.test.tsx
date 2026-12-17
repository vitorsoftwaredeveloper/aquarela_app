// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormProvider, useForm } from "react-hook-form";
import { expect, it } from "vitest";
import type { CriancaFormData } from "@/schemas/crianca";
import type { PlanoConfig } from "@/types/configPrecos";
import { EtapaFinanceiro } from "./EtapaFinanceiro";
import { mensalidadeDoPlano } from "./planoDaMensalidade";
import { usePlanoDaMensalidade } from "./usePlanoDaMensalidade";

const DIARIA: PlanoConfig = {
  nome: "Diária",
  tipo: "integral",
  valorMensal: 1980,
};

function Financeiro({ aoLerValor }: { aoLerValor: (valor: number) => void }) {
  const form = useForm<CriancaFormData>();
  const mensalidade = usePlanoDaMensalidade([DIARIA], undefined, form.setValue);
  return (
    <FormProvider {...form}>
      <EtapaFinanceiro
        planos={[DIARIA]}
        carregandoPlanos={false}
        mensalidade={mensalidade}
      >
        <button
          type="button"
          onClick={() =>
            aoLerValor(form.getValues("financeiro.valorMensalidade"))
          }
        >
          Ler valor
        </button>
      </EtapaFinanceiro>
    </FormProvider>
  );
}

it("não troca o valor da mensalidade pela quantidade de dias ao alternar o modo", async () => {
  const user = userEvent.setup();
  let valor = 0;
  render(<Financeiro aoLerValor={(lido) => (valor = lido)} />);
  const abrir = (modo: string) =>
    user.click(screen.getByRole("tab", { name: modo }));

  await abrir("Valor personalizado");
  await abrir("Plano fixo");
  await abrir("Valor personalizado");

  const campo = screen.getByLabelText("Valor mensal (R$)");
  await user.click(campo);
  await user.tab();
  await user.click(screen.getByRole("button", { name: "Ler valor" }));

  expect(valor).toBe(mensalidadeDoPlano(DIARIA, 20));
  expect(campo).toHaveValue(valor);
});
