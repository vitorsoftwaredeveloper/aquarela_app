import { describe, expect, it } from "vitest";
import type { AgendaRegistroPayload } from "@/types/professorAgenda";
import {
  abrirFormulario,
  faltaHoraDeChegada,
  montarRegistro,
  temInformacao,
} from "./formulario";

const vazio = abrirFormulario(null);

describe("registro da agenda", () => {
  it("não altera o que foi salvo quando reabre e grava sem mexer", () => {
    const salvo: Partial<AgendaRegistroPayload> = {
      alimentacao: [
        { refeicao: "cafe", aceitacao: "tudo" },
        { refeicao: "janta", aceitacao: "recusou" },
      ],
      sono: [{ inicio: "12:30", fim: "14:00" }],
      atividades: ["Pintura"],
      humor: "feliz",
      higiene: { fraldas: 2 },
      observacoes: "Dia tranquilo",
      tarefaCasa: { status: "feito", observacao: "Página 3" },
      presenca: { status: "atrasado", horaChegada: "09:10" },
    };
    const form = abrirFormulario({ criancaId: "c1", data: "", ...salvo });
    expect(montarRegistro("c1", form)).toMatchObject(salvo);
  });

  it("converte a intercorrência na categoria da API e mantém o rótulo", () => {
    const registro = montarRegistro("c1", {
      ...vazio,
      intercorrencias: ["Mal-estar"],
    });
    expect(registro.intercorrencias).toEqual([
      expect.objectContaining({ tipo: "doenca", descricao: "Mal-estar" }),
    ]);
  });

  it("descarta a hora de chegada de quem não chegou atrasado", () => {
    const registro = montarRegistro("c1", {
      ...vazio,
      presenca: "presente",
      horaChegada: "09:10",
    });
    expect(registro.presenca?.horaChegada).toBeUndefined();
  });

  it("só conta como preenchida quando há algo a registrar", () => {
    const informado = (campos: Partial<typeof vazio>) =>
      temInformacao(montarRegistro("c1", { ...vazio, ...campos }));
    expect(informado({})).toBe(false);
    expect(informado({ observacoes: "   " })).toBe(false);
    expect(informado({ refeicoes: ["Almoço"] })).toBe(false);
    expect(
      informado({ refeicoes: ["Almoço"], aceitacao: { Almoço: "parte" } }),
    ).toBe(true);
    expect(informado({ fraldas: 1 })).toBe(true);
  });

  it("exige a hora de chegada só no atraso", () => {
    expect(faltaHoraDeChegada({ ...vazio, presenca: "atrasado" })).toBe(true);
    expect(faltaHoraDeChegada({ ...vazio, presenca: "falta" })).toBe(false);
  });
});
