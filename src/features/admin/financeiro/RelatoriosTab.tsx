"use client";

import { useState } from "react";
import { Lock, Receipt } from "lucide-react";
import { Badge, Select, Tooltip } from "@/components";
import { useFetch } from "@/hooks/useFetch";
import { FinanceiroAdminService } from "@/services/financeiroAdminService";
import type { RelatorioAnualCrianca } from "@/types/financeiroAdmin";
import { exportToXlsx } from "@/utils/exportXlsx";
import { exportToPdfTable } from "@/utils/exportPdfTable";
import { MESES_CURTO, anoAtual } from "@/utils/data";
import { formatBRL } from "@/utils/moeda";
import { CartaoDaLista } from "../ListState";
import { BotoesExportar } from "./BotoesExportar";
import styles from "../admin.module.css";
import relatorios from "./relatoriosTab.module.css";

const valorDoMes = (crianca: RelatorioAnualCrianca, mes: number): number =>
  crianca.meses.find((m) => m.mes === mes)?.valor ?? 0;

/**
 * Relatório anual de pagamentos por criança × mês. Ano já fechado pelo cron
 * `limparDadosAnoAnterior` vem do snapshot consolidado (`origem`), porque os
 * pagamentos crus daquele ano foram expurgados do banco.
 */
export function RelatoriosTab() {
  const [ano, setAno] = useState(anoAtual);
  const consulta = useFetch(
    () => FinanceiroAdminService.getRelatorioAnual(ano),
    [ano],
  );

  const { data } = consulta;
  const criancas = data?.criancas ?? [];
  const anos = data?.anosDisponiveis?.length
    ? data.anosDisponiveis
    : [anoAtual()];

  const totalDoMes = (mes: number): number =>
    criancas.reduce((soma, crianca) => soma + valorDoMes(crianca, mes), 0);

  function exportarExcel() {
    exportToXlsx(
      criancas.map((crianca) => ({
        Criança: crianca.nome,
        Turma: crianca.turmaNome ?? "—",
        ...Object.fromEntries(
          MESES_CURTO.map((label, indice) => [
            label,
            valorDoMes(crianca, indice + 1),
          ]),
        ),
        Total: crianca.total,
      })),
      `relatorio-pagamentos-${ano}.xlsx`,
      String(ano),
    );
  }

  function exportarPdf() {
    exportToPdfTable(
      `Pagamentos por criança — ${ano}`,
      ["Criança", ...MESES_CURTO, "Total"],
      criancas.map((crianca) => [
        crianca.nome,
        ...MESES_CURTO.map((_, indice) => {
          const valor = valorDoMes(crianca, indice + 1);
          return valor ? valor.toFixed(0) : "—";
        }),
        crianca.total.toFixed(0),
      ]),
      `relatorio-pagamentos-${ano}.pdf`,
    );
  }

  return (
    <>
      <div className={relatorios.toolbar}>
        <div className={relatorios.anoField}>
          <Select
            aria-label="Ano do relatório"
            options={anos.map((item) => ({
              value: String(item),
              label: String(item),
            }))}
            value={String(ano)}
            onChange={(event) => setAno(Number(event.target.value))}
          />
        </div>

        {data?.origem === "consolidado" && (
          <Tooltip label="Ano fechado: os pagamentos foram expurgados e este relatório é o histórico consolidado.">
            <span className={relatorios.selo}>
              <Badge tone="neutral">
                <Lock size={12} /> Ano fechado
              </Badge>
            </span>
          </Tooltip>
        )}

        <div className={relatorios.acoes}>
          <BotoesExportar
            onPdf={exportarPdf}
            onExcel={exportarExcel}
            disabled={criancas.length === 0}
          />
        </div>
      </div>

      {data && criancas.length > 0 && (
        <div className={relatorios.kpis}>
          <Kpi
            label="Recebido no ano"
            valor={formatBRL(data.totais.pagamentos)}
          />
          <Kpi
            label="Despesas no ano"
            valor={formatBRL(data.totais.despesas)}
          />
          <Kpi
            label="Saldo"
            valor={formatBRL(data.totais.saldo)}
            tone={data.totais.saldo < 0 ? "danger" : "positivo"}
          />
          <Kpi
            label="Crianças com pagamento"
            valor={String(data.totais.criancasComPagamento)}
          />
          <Kpi
            label="Ticket médio"
            valor={formatBRL(data.totais.ticketMedio)}
          />
        </div>
      )}

      <CartaoDaLista
        consulta={consulta}
        quantidade={criancas.length}
        colunas={6}
        vazia={{
          icon: <Receipt size={24} />,
          title: `Nenhum pagamento em ${ano}`,
          text: "Assim que houver pagamentos registrados no ano, eles aparecem aqui.",
        }}
      >
        <table className={`${styles.table} ${relatorios.grade}`}>
          <thead>
            <tr>
              <th className={relatorios.colunaFixa}>Criança</th>
              {MESES_CURTO.map((label) => (
                <th key={label} className={relatorios.colunaMes}>
                  {label}
                </th>
              ))}
              <th className={relatorios.colunaMes}>Total</th>
            </tr>
          </thead>
          <tbody>
            {criancas.map((crianca) => (
              <tr key={crianca.criancaId}>
                <td className={relatorios.colunaFixa}>
                  <div className={styles.cellName}>{crianca.nome}</div>
                  <div className={styles.cellSub}>
                    {crianca.turmaNome ?? "—"}
                  </div>
                </td>
                {MESES_CURTO.map((label, indice) => {
                  const valor = valorDoMes(crianca, indice + 1);
                  return (
                    <td
                      key={label}
                      className={`${relatorios.colunaMes} ${
                        valor ? "" : relatorios.vazio
                      }`}
                    >
                      {valor ? formatBRL(valor) : "—"}
                    </td>
                  );
                })}
                <td className={relatorios.total}>{formatBRL(crianca.total)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className={relatorios.colunaFixa}>Total do mês</td>
              {MESES_CURTO.map((label, indice) => (
                <td key={label} className={relatorios.colunaMes}>
                  {formatBRL(totalDoMes(indice + 1))}
                </td>
              ))}
              <td className={relatorios.total}>
                {formatBRL(data?.totais.pagamentos ?? 0)}
              </td>
            </tr>
          </tfoot>
        </table>
      </CartaoDaLista>
    </>
  );
}

function Kpi({
  label,
  valor,
  tone,
}: {
  label: string;
  valor: string;
  tone?: "positivo" | "danger";
}) {
  return (
    <div className={relatorios.kpi}>
      <span className={relatorios.kpiLabel}>{label}</span>
      <strong
        className={`${relatorios.kpiValor} ${
          tone ? relatorios[tone] : ""
        }`.trim()}
      >
        {valor}
      </strong>
    </div>
  );
}
