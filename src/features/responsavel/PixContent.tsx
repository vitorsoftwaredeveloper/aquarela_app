"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components";
import { IS_DEV_DATA } from "@/config/env";
import { FinanceiroService } from "@/services/financeiroService";
import { getApiErrorCode, getApiErrorMessage } from "@/services/apiError";
import {
  nomeDaCompetencia,
  type Mensalidade,
  type Pagamento,
} from "@/types/financeiro";
import { formatBRL } from "@/utils/moeda";
import styles from "./responsavel.module.css";

export function PixContent({
  mensalidade,
  onPaid,
  onClose,
}: {
  mensalidade: Mensalidade;
  onPaid: () => void;
  onClose: () => void;
}) {
  const [pagamento, setPagamento] = useState<Pagamento | null>(null);
  const [paid, setPaid] = useState(false);
  const [copied, setCopied] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const onCloseRef = useRef(onClose);
  const onPaidRef = useRef(onPaid);

  useEffect(() => {
    onCloseRef.current = onClose;
    onPaidRef.current = onPaid;
  });

  useEffect(() => {
    if (paid) return;
    const id = setTimeout(
      () => {
        onPaidRef.current();
        onCloseRef.current();
      },
      5 * 60 * 1000,
    );
    return () => clearTimeout(id);
  }, [paid]);

  useEffect(() => {
    let cancelado = false;
    FinanceiroService.criarPagamento(mensalidade._id)
      .then((p) => {
        if (!cancelado) setPagamento(p);
      })
      .catch((err) => {
        if (cancelado) return;
        if (getApiErrorCode(err) === "MENSALIDADE_PAGA") {
          setPaid(true);
          onPaid();
          return;
        }
        setErro(getApiErrorMessage(err));
      });
    return () => {
      cancelado = true;
    };
  }, [mensalidade._id, tentativa, onPaid]);

  useEffect(() => {
    if (IS_DEV_DATA || !pagamento || paid) return;
    const id = setInterval(async () => {
      try {
        const p = await FinanceiroService.getPagamento(pagamento.txid);
        if (p.status === "pago") {
          setPaid(true);
          onPaid();
          clearInterval(id);
        } else if (p.status === "expirado") {
          setErro("A cobrança expirou. Gere um novo PIX para pagar.");
          clearInterval(id);
        }
      } catch {
        /* falha transitória de rede: mantém aguardando */
      }
    }, 4000);
    return () => clearInterval(id);
  }, [pagamento, paid, onPaid]);

  function tentarDeNovo() {
    setErro(null);
    setPagamento(null);
    setTentativa((t) => t + 1);
  }

  function copy() {
    if (!pagamento) return;
    navigator.clipboard?.writeText(pagamento.pixCopiaECola);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (paid) {
    return (
      <div className={styles.pixPaid}>
        <span className={styles.pixCheck}>
          <CheckCircle2 size={44} />
        </span>
        <div>
          <div className={styles.pixPaidTitle}>Pagamento confirmado</div>
          <div className={styles.pixPaidSub}>
            {nomeDaCompetencia(mensalidade)} · {formatBRL(mensalidade.valor)}
          </div>
        </div>
        <button
          className={styles.payBtn}
          style={{ width: "100%", padding: 13 }}
          onClick={onClose}
        >
          Voltar ao financeiro
        </button>
      </div>
    );
  }

  if (erro) {
    return (
      <div className={styles.pix}>
        <div className={styles.pixMonth}>
          {nomeDaCompetencia(mensalidade)} · mensalidade
        </div>
        <div className={styles.pixValue}>{formatBRL(mensalidade.valor)}</div>
        <div
          className={styles.pixWaiting}
          style={{
            background: "var(--color-danger-soft)",
            borderColor: "var(--color-danger)",
          }}
          role="alert"
        >
          <span
            className={styles.pixWaitingText}
            style={{ color: "var(--color-danger-strong)" }}
          >
            {erro}
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, width: "100%", marginTop: 14 }}>
          <Button variant="secondary" onClick={onClose} style={{ flex: 1 }}>
            Fechar
          </Button>
          <Button onClick={tentarDeNovo} style={{ flex: 1 }}>
            Tentar de novo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pix}>
      <div className={styles.pixMonth}>
        {nomeDaCompetencia(mensalidade)} · mensalidade
      </div>
      <div className={styles.pixValue}>{formatBRL(mensalidade.valor)}</div>
      <div className={styles.pixQr}>
        {pagamento ? (
          <QRCodeSVG
            value={pagamento.pixCopiaECola}
            size={188}
            level="M"
            className={styles.pixQrSvg}
          />
        ) : (
          <div style={{ width: "100%", aspectRatio: "1" }} />
        )}
      </div>
      <div className={styles.pixHint}>
        Escaneie o QR ou copie o código abaixo
      </div>
      <div className={styles.pixCodeRow}>
        <span className={styles.pixCode}>
          {pagamento?.pixCopiaECola ?? "Gerando cobrança…"}
        </span>
        <button className={styles.copyBtn} onClick={copy} disabled={!pagamento}>
          {copied ? "Copiado!" : "Copiar"}
        </button>
      </div>
      <div className={styles.pixWaiting}>
        <span className={styles.pixSpinner} aria-hidden />
        <span className={styles.pixWaitingText}>Aguardando pagamento…</span>
      </div>
      {IS_DEV_DATA && (
        <button
          className={styles.payBtn}
          style={{ width: "100%", padding: 13, marginTop: 14 }}
          onClick={() => {
            setPaid(true);
            onPaid();
          }}
        >
          Simular confirmação do PIX
        </button>
      )}
    </div>
  );
}
