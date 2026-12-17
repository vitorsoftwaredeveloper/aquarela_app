"use client";

import { BookOpen } from "lucide-react";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { EscolherTurma } from "./EscolherTurma";
import { useNomeDoProfessor } from "./useNomeDoProfessor";

export function PlanosAulaTurmasScreen() {
  usePageTitle("Planos de aula", `${useNomeDoProfessor()} · escolha a turma`);

  return (
    <EscolherTurma icone={<BookOpen size={26} />} destino="/planos-aula" />
  );
}
