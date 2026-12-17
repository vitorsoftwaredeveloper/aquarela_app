"use client";

import { useState } from "react";

export function useBuscaPorNome<T extends { nome?: string }>(itens: T[]) {
  const [busca, setBusca] = useState("");
  const termo = busca.trim().toLowerCase();
  const encontrados = termo
    ? itens.filter((item) => item.nome?.toLowerCase().includes(termo))
    : itens;
  return { busca, setBusca, encontrados };
}
