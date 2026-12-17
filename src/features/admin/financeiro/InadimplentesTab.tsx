"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Send, TriangleAlert } from "lucide-react";
import { Badge, Button, MensagemErro, Modal } from "@/components";
import { useAcao } from "@/hooks/useAcao";
import { useFetch } from "@/hooks/useFetch";
import { FinanceiroAdminService } from "@/services/financeiroAdminService";
import type { ResultadoDisparoCobrancas } from "@/types/financeiroAdmin";
import { hojeISO } from "@/utils/data";
import { exportToPdfTable } from "@/utils/exportPdfTable";
import { exportToXlsx } from "@/utils/exportXlsx";
import { formatBRL } from "@/utils/moeda";
import { Listagem } from "../ListState";
import { BotoesExportar } from "./BotoesExportar";
import disparo from "./dispararCobrancas.module.css";
import styles from "../admin.module.css";

const contar = (quantidade: number, singular: string, plural: string): string =>
  `${quantidade} ${quantidade === 1 ? singular : plural}`;

const emMeses = (quantidade: number): string =>
  contar(quantidade, "mês", "meses");

export function InadimplentesTab() {
  const consulta = useFetch(() => FinanceiroAdminService.getInadimplentes());
  const lista = consulta.data ?? [];
  const total = lista.reduce((s, i) => s + i.valorTotal, 0);

  function exportarExcel() {
    exportToXlsx(
      lista.map((i) => ({
        Criança: i.criancaNome,
        Turma: i.turmaNome ?? "—",
        Responsável: i.responsavelNome,
        Contato: i.responsavelContato ?? "—",
        "Meses em atraso": i.mesesEmAtraso,
        "Valor total": i.valorTotal,
      })),
      `inadimplentes-${hojeISO()}.xlsx`,
      "Inadimplentes",
    );
  }

  function exportarPdf() {
    exportToPdfTable(
      "Inadimplentes",
      ["Criança", "Responsável", "Atraso", "Valor total"],
      lista.map((i) => [
        i.criancaNome,
        i.responsavelNome,
        `${emMeses(i.mesesEmAtraso)}`,
        formatBRL(i.valorTotal),
      ]),
      `inadimplentes-${hojeISO()}.pdf`,
    );
  }

  return (
    <>
      <div className={styles.toolbar}>
        <span>
          Em aberto:{" "}
          <b style={{ color: "var(--color-danger-strong)" }}>
            {formatBRL(total)}
          </b>{" "}
          · {lista.length} famílias
        </span>
        <div className={styles.toolbarActions}>
          <BotoesExportar
            onPdf={exportarPdf}
            onExcel={exportarExcel}
            disabled={lista.length === 0}
          />
          <DispararCobrancas />
        </div>
      </div>

      <Listagem
        consulta={consulta}
        itens={lista}
        colunas={["Criança", "Responsável", "Atraso", "Valor total"]}
        comAcoes={false}
        vazia={{
          icon: <TriangleAlert size={24} />,
          title: "Nenhum inadimplente",
          text: "Todas as mensalidades estão em dia. 🎉",
        }}
        linha={(i) => (
          <tr key={i.criancaId}>
            <td>
              <div className={styles.cellName}>{i.criancaNome}</div>
              <div className={styles.cellSub}>{i.turmaNome ?? "—"}</div>
            </td>
            <td>
              <div>{i.responsavelNome}</div>
              {i.responsavelContato && (
                <div className={styles.cellSub}>{i.responsavelContato}</div>
              )}
            </td>
            <td>
              <Badge tone={i.mesesEmAtraso >= 3 ? "danger" : "warning"}>
                {emMeses(i.mesesEmAtraso)}
              </Badge>
            </td>
            <td style={{ fontWeight: 600 }}>{formatBRL(i.valorTotal)}</td>
          </tr>
        )}
      />
    </>
  );
}

function DispararCobrancas() {
  const [aberto, setAberto] = useState(false);
  const { ocupado, erro, executar } = useAcao();
  const [previa, setPrevia] = useState<ResultadoDisparoCobrancas | null>(null);
  const [resultado, setResultado] = useState<ResultadoDisparoCobrancas | null>(
    null,
  );

  const fechar = () => setAberto(false);

  function abrir() {
    setPrevia(null);
    setResultado(null);
    setAberto(true);
    void executar(async () =>
      setPrevia(await FinanceiroAdminService.dispararCobrancas(true)),
    );
  }

  function confirmar() {
    void executar(async () =>
      setResultado(await FinanceiroAdminService.dispararCobrancas(false)),
    );
  }

  return (
    <>
      <Button size="sm" onClick={abrir}>
        <Send size={16} />
        Disparar cobranças agora
      </Button>

      <Modal
        open={aberto}
        onClose={fechar}
        title="Disparar cobranças"
        footer={
          resultado ? (
            <Button onClick={fechar}>Fechar</Button>
          ) : (
            <>
              <Button variant="secondary" onClick={fechar} disabled={ocupado}>
                Cancelar
              </Button>
              <Button onClick={confirmar} disabled={ocupado || !previa}>
                {ocupado ? "Disparando…" : "Confirmar disparo"}
              </Button>
            </>
          )
        }
      >
        {ocupado && !previa && (
          <p className={styles.formHint}>Calculando quem seria notificado…</p>
        )}

        {previa && !resultado && (
          <div className={disparo.previa}>
            <p className={styles.formHint}>
              Mensalidades em aberto até o fim do mês, agrupadas por responsável
              (1 push por pessoa).
            </p>
            <div className={disparo.notificados}>
              <Send size={16} />
              {contar(
                previa.responsaveisNotificados,
                "responsável seria notificado",
                "responsáveis seriam notificados",
              )}
            </div>
            {previa.responsaveisSemToken > 0 && (
              <div className={disparo.semToken}>
                <AlertCircle size={16} />
                {contar(
                  previa.responsaveisSemToken,
                  "responsável sem token válido",
                  "responsáveis sem token válido",
                )}{" "}
                (não recebem push)
              </div>
            )}
          </div>
        )}

        {resultado && (
          <div className={disparo.resultado}>
            <CheckCircle2 size={18} />
            <span>
              {contar(
                resultado.responsaveisNotificados,
                "responsável notificado",
                "responsáveis notificados",
              )}
              {resultado.responsaveisSemToken > 0 &&
                ` · ${resultado.responsaveisSemToken} sem token válido`}
              .{" "}
              {contar(
                resultado.mensalidadesAtualizadas,
                "mensalidade marcada",
                "mensalidades marcadas",
              )}
              .
            </span>
          </div>
        )}

        <MensagemErro mensagem={erro} style={{ marginTop: 14 }} />
      </Modal>
    </>
  );
}
