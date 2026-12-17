"use client";

import { Images } from "lucide-react";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { EscolherTurma } from "./EscolherTurma";
import { useNomeDoProfessor } from "./useNomeDoProfessor";

export function MuralTurmasScreen() {
  usePageTitle("Mural de fotos", `${useNomeDoProfessor()} · escolha a turma`);

  return <EscolherTurma icone={<Images size={26} />} destino="/mural" />;
}
