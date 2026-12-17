"use client";

import { useState } from "react";
import { Banknote } from "lucide-react";
import { Button, Tooltip } from "@/components";
import { useFetch } from "@/hooks/useFetch";
import { CriancasService } from "@/services/criancas";
import type { CriancaCadastro } from "@/types/criancaCadastro";
import {
  BuscaDeCrianca,
  listaDeCriancasVazia,
  ResponsavelPrincipal,
} from "../criancas/BuscaDeCrianca";
import { Listagem } from "../ListState";
import { useBuscaPorNome } from "../useBuscaPorNome";
import { FinanceiroCriancaModal } from "./FinanceiroCriancaModal";
import styles from "../admin.module.css";

export function PagamentosTab() {
  const cadastros = useFetch(() => CriancasService.listCadastros());
  const { busca, setBusca, encontrados } = useBuscaPorNome(
    cadastros.data ?? [],
  );
  const [aberta, setAberta] = useState<CriancaCadastro | null>(null);

  return (
    <>
      <div className={styles.toolbar}>
        <span>Registre um pagamento recebido em mãos pela secretaria.</span>
        {!!cadastros.data?.length && (
          <div style={{ marginLeft: "auto", maxWidth: 260, width: "100%" }}>
            <BuscaDeCrianca busca={busca} onChange={setBusca} />
          </div>
        )}
      </div>

      <Listagem
        consulta={cadastros}
        itens={encontrados}
        colunas={["Criança", "Turma", "Responsável"]}
        vazia={listaDeCriancasVazia(
          busca,
          "Cadastre crianças para registrar pagamentos.",
        )}
        linha={(c) => (
          <tr key={c._id}>
            <td className={styles.cellName}>{c.nome}</td>
            <td>{c.turmaNome ?? "—"}</td>
            <td>
              <ResponsavelPrincipal
                responsavel={c.responsaveis?.[0]}
                className={styles.cellSub}
              />
            </td>
            <td>
              <div className={styles.rowActions}>
                <Tooltip label="Registrar pagamento">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setAberta(c)}
                  >
                    <Banknote size={14} /> Registrar
                  </Button>
                </Tooltip>
              </div>
            </td>
          </tr>
        )}
      />

      <FinanceiroCriancaModal
        crianca={aberta}
        onClose={() => setAberta(null)}
      />
    </>
  );
}
