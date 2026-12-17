"use client";

import { useState } from "react";
import { Tabs } from "@/components";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { DespesasTab } from "./DespesasTab";
import { InadimplentesTab } from "./InadimplentesTab";
import { PagamentosTab } from "./PagamentosTab";
import { PlanosTab } from "./PlanosTab";
import { RelatoriosTab } from "./RelatoriosTab";
import styles from "../admin.module.css";

const ABAS = [
  { value: "despesas", label: "Despesas", Conteudo: DespesasTab },
  {
    value: "inadimplentes",
    label: "Inadimplentes",
    Conteudo: InadimplentesTab,
  },
  { value: "pagamentos", label: "Pagamentos", Conteudo: PagamentosTab },
  { value: "relatorios", label: "Relatórios", Conteudo: RelatoriosTab },
  { value: "planos", label: "Planos", Conteudo: PlanosTab },
];

export function FinanceiroAdminScreen() {
  usePageTitle(
    "Financeiro",
    "Despesas, inadimplência, relatórios e planos de mensalidade.",
  );

  const [aba, setAba] = useState(ABAS[0].value);

  return (
    <div className={styles.page}>
      <Tabs tabs={ABAS} value={aba} onChange={setAba} />
      {ABAS.map(
        ({ value, Conteudo }) => value === aba && <Conteudo key={value} />,
      )}
    </div>
  );
}
