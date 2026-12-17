"use client";

import { useState } from "react";

export function useCrud<T>() {
  const [formulario, setFormulario] = useState<{ item: T | null } | null>(null);
  const [removendo, setRemovendo] = useState<T | null>(null);

  return {
    formAberto: formulario !== null,
    editando: formulario?.item ?? null,
    adicionar: () => setFormulario({ item: null }),
    editar: (item: T) => setFormulario({ item }),
    fecharForm: () => setFormulario(null),
    removendo,
    pedirRemocao: (item: T) => setRemovendo(item),
    fecharRemocao: () => setRemovendo(null),
  };
}
