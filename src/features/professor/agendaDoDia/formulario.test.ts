import { describe, expect, it } from "vitest";
import type { AgendaRegistroPayload } from "@/types/professorAgenda";
import {
  abrirFormulario,
  faltaHoraDeChegada,
  montarRegistro,
  refeicoesSemAceitacao,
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

  it("reabrir agenda com anexo devolve só o que a API aceita", () => {
    const form = abrirFormulario({
      criancaId: "c1",
      data: "",
      anexos: [
        {
          key: "k",
          nome: "f.jpg",
          contentType: "image/jpeg",
          tamanho: 10,
          url: "https://s3/x",
        } as never,
      ],
    });
    expect(montarRegistro("c1", form).anexos).toEqual([
      { key: "k", nome: "f.jpg", contentType: "image/jpeg", tamanho: 10 },
    ]);
  });

  it("editar não muda a hora das intercorrências já registradas", () => {
    const form = abrirFormulario({
      criancaId: "c1",
      data: "",
      intercorrencias: [
        { tipo: "doenca", descricao: "Mal-estar", hora: "10:15" },
      ],
    });
    expect(montarRegistro("c1", form).intercorrencias?.[0].hora).toBe("10:15");
  });

  it("justificativa só vai junto com falta", () => {
    const registro = montarRegistro("c1", {
      ...vazio,
      presenca: "presente",
      justificativa: "consulta",
    });
    expect(registro.presenca?.justificativa).toBeUndefined();
  });

  it("aponta a refeição marcada sem aceitação", () => {
    expect(
      refeicoesSemAceitacao({
        ...vazio,
        refeicoes: ["Almoço", "Lanche"],
        aceitacao: { Almoço: "tudo" },
      }),
    ).toEqual(["Lanche"]);
  });
});
