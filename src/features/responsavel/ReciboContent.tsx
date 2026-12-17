"use client";

import { useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { Button, Logo } from "@/components";
import type { Mensalidade } from "@/types/financeiro";
import { formatBRL } from "@/utils/moeda";
import { formatarDiaDoInstante } from "@/utils/data";
import { baixarReciboPdf } from "@/utils/exportRecibo";
import styles from "./responsavel.module.css";

export function ReciboContent({
  mensalidade,
  crianca,
}: {
  mensalidade: Mensalidade;
  crianca: { nome: string; cpf?: string };
}) {
  const [gerando, setGerando] = useState(false);
  const linhas: [string, string][] = [
    ["Aluno(a)", crianca.nome],
    ...(crianca.cpf
      ? ([["CPF do aluno(a)", crianca.cpf]] as [string, string][])
      : []),
    ["Competência", `${mensalidade.mesLabel}/${mensalidade.ano}`],
    ["Forma de pagamento", "PIX"],
    [
      "Data do pagamento",
      mensalidade.updatedAt
        ? formatarDiaDoInstante(mensalidade.updatedAt)
        : "—",
    ],
    ["ID da transação", mensalidade._id],
    ["Beneficiário", "Aquarela Kids LTDA"],
  ];

  return (
    <div className={styles.recibo}>
      <div className={styles.reciboHeader}>
        <span className={styles.reciboMark} aria-hidden>
          <Logo size={72} />
        </span>
        <div className={styles.reciboTitle}>Comprovante de pagamento</div>
        <div className={styles.reciboSub}>Aquarela Kids · Berçário</div>
      </div>

      <div className={styles.reciboValueLabel}>Valor pago</div>
      <div className={styles.reciboValue}>{formatBRL(mensalidade.valor)}</div>
      <span className={styles.reciboPaidBadge}>
        <CheckCircle2 size={13} /> Pago
      </span>

      <div className={styles.reciboRows}>
        {linhas.map(([label, valor]) => (
          <div key={label} className={styles.reciboRow}>
            <span className={styles.reciboRowLabel}>{label}</span>
            <span className={styles.reciboRowValue}>{valor}</span>
          </div>
        ))}
      </div>

      <Button
        style={{ width: "100%" }}
        disabled={gerando}
        onClick={async () => {
          setGerando(true);
          try {
            await baixarReciboPdf(
              { valor: formatBRL(mensalidade.valor), linhas },
              `recibo-${mensalidade.mesLabel.toLowerCase()}-${mensalidade.ano}.pdf`,
            );
          } finally {
            setGerando(false);
          }
        }}
      >
        {gerando ? (
          <>
            <span className={styles.reciboSpinner} aria-hidden /> Gerando PDF…
          </>
        ) : (
          <>
            <Download size={16} /> Baixar PDF
          </>
        )}
      </Button>
    </div>
  );
}
