"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Download,
  AlertTriangle,
  TriangleAlert,
} from "lucide-react";
import { EstadoDaTela, FalhaAoCarregar, Modal, Skeleton } from "@/components";
import { useResponsavel } from "@/contexts/ResponsavelContext";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { isDesktopViewport } from "@/utils/device";
import {
  nomeDaCompetencia,
  type Mensalidade,
  type StatusMensalidade,
} from "@/types/financeiro";
import { formatBRL } from "@/utils/moeda";
import { anoAtual, formatarDiaDoInstante } from "@/utils/data";
import { PixContent } from "./PixContent";
import { ReciboContent } from "./ReciboContent";
import { useMensalidades } from "./useMensalidades";
import styles from "./responsavel.module.css";

const STATUS_VISUAL: Record<
  StatusMensalidade,
  { badgeBg: string; badgeFg: string; label: string; fg: string }
> = {
  pago: {
    badgeBg: "var(--r-grass)",
    badgeFg: "var(--r-ink)",
    label: "Pago",
    fg: "var(--color-secondary-strong)",
  },
  aberto: {
    badgeBg: "var(--r-sun)",
    badgeFg: "var(--r-ink)",
    label: "Em aberto",
    fg: "var(--text-soft)",
  },
  atrasado: {
    badgeBg: "var(--color-danger-soft)",
    badgeFg: "var(--color-danger-strong)",
    label: "Atrasado",
    fg: "var(--color-danger-strong)",
  },
};

export function FinanceiroScreen() {
  const router = useRouter();
  const {
    active,
    meses: data,
    carregando,
    error,
    reload,
    aposPagar,
  } = useMensalidades();
  const filhos = useResponsavel();
  const [paying, setPaying] = useState<Mensalidade | null>(null);
  const [recibo, setRecibo] = useState<Mensalidade | null>(null);

  function abrirPagamento(m: Mensalidade) {
    if (isDesktopViewport()) {
      router.push(`/financeiro/${m._id}/pix`);
      return;
    }
    setPaying(m);
  }

  function abrirComprovante(m: Mensalidade) {
    if (isDesktopViewport()) {
      router.push(`/financeiro/${m._id}/comprovante`);
      return;
    }
    setRecibo(m);
  }

  const meses = data ?? [];
  const emAberto = meses
    .filter((m) => m.status !== "pago")
    .reduce((sum, m) => sum + m.valor, 0);
  const inadimplentes = meses.filter((m) => m.inadimplenteDesde);
  const [inadimplenteDesde] = inadimplentes
    .flatMap((m) => m.inadimplenteDesde ?? [])
    .sort();
  const valorInadimplente = inadimplentes.reduce(
    (soma, m) => soma + m.valor,
    0,
  );
  const proximaMensalidade = meses
    .filter((m) => m.status !== "pago")
    .sort((a, b) => a.ano - b.ano || a.mes - b.mes)[0];

  usePageTitle(
    "Financeiro",
    active
      ? active.nome + (active.turmaNome ? ` · Turma ${active.turmaNome}` : "")
      : undefined,
  );

  // Só o carregamento inicial (sem dados) bloqueia a tela. Um reload em
  // background (ex.: `onPaid` após confirmar o PIX) NÃO pode desmontar a lista
  // e o Modal: se desmontar, o PixContent remonta, perde o estado `paid` e
  // recria a cobrança — 409 → paid → reload → loop infinito reabrindo o modal.
  if (carregando) {
    return (
      <div role="status" aria-label="Carregando…">
        <div className={styles.finCards}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.finCard}>
              <Skeleton width="60%" height={11} style={{ marginBottom: 6 }} />
              <Skeleton width="45%" height={18} />
            </div>
          ))}
        </div>
        <div className={styles.monthList}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.monthRow}>
              <Skeleton width={42} height={42} radius={12} />
              <span style={{ flex: 1 }}>
                <Skeleton width="40%" height={14} style={{ marginBottom: 6 }} />
                <Skeleton width="55%" height={12} />
              </span>
              <Skeleton width={70} height={30} radius={12} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!active && filhos.error) {
    return (
      <FalhaAoCarregar mensagem={filhos.error} onRepetir={filhos.reload} />
    );
  }

  if (!active) {
    return (
      <EstadoDaTela selo="Sem filhos vinculados">
        Nenhuma criança vinculada a esta conta.
      </EstadoDaTela>
    );
  }

  return (
    <div>
      <div className={styles.finCards}>
        <div className={styles.finCard}>
          <div className={styles.finCardLabel}>Em aberto</div>
          <div className={styles.finCardValue}>{formatBRL(emAberto)}</div>
        </div>
        <div className={styles.finCard}>
          <div className={styles.finCardLabel}>Ano letivo</div>
          <div className={styles.finCardValue}>{anoAtual()}</div>
        </div>
        <div className={styles.finCard}>
          <div className={styles.finCardLabel}>Próximo vencimento</div>
          <div className={styles.finCardValue}>
            {proximaMensalidade ? (
              <>
                <span className={styles.finCardValueLong}>
                  {proximaMensalidade.mesLabel}/{proximaMensalidade.ano}
                </span>
                <span className={styles.finCardValueShort}>
                  {proximaMensalidade.mesShort}/
                  {String(proximaMensalidade.ano).slice(-2)}
                </span>
              </>
            ) : (
              "Em dia"
            )}
          </div>
        </div>
      </div>

      {inadimplentes.length > 0 && (
        <div className={styles.inadimplenteAlert} role="alert">
          <span className={styles.inadimplenteIcon}>
            <TriangleAlert size={18} />
          </span>
          <div>
            <div className={styles.inadimplenteTitle}>
              Inadimplente desde {formatarDiaDoInstante(inadimplenteDesde)}
            </div>
            <div className={styles.inadimplenteText}>
              Total em aberto: {formatBRL(valorInadimplente)}
            </div>
          </div>
        </div>
      )}

      {error ? (
        <FalhaAoCarregar mensagem={error} onRepetir={reload} />
      ) : meses.length === 0 ? (
        <EstadoDaTela selo="Sem mensalidades">
          Ainda não há mensalidades geradas para {active.nome} este ano.
        </EstadoDaTela>
      ) : (
        <>
          <div className={styles.blockTitle} style={{ margin: "18px 16px 0" }}>
            Mensalidades
          </div>
          <div className={styles.monthList}>
            {meses.map((m) => {
              const v = STATUS_VISUAL[m.status];
              const StatusIcon =
                m.status === "pago"
                  ? CheckCircle2
                  : m.status === "atrasado"
                    ? AlertTriangle
                    : Clock;
              return (
                <div key={m._id} className={styles.monthRow}>
                  <span
                    className={styles.monthBadge}
                    style={{ background: v.badgeBg, color: v.badgeFg }}
                  >
                    {m.mesShort}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div className={styles.monthName}>
                      {nomeDaCompetencia(m)}
                    </div>
                    <div className={styles.monthStatus} style={{ color: v.fg }}>
                      <StatusIcon size={14} aria-hidden />
                      {v.label}
                    </div>
                    <div className={styles.monthValue}>
                      {formatBRL(m.valor)}
                    </div>
                  </div>
                  {m.status === "pago" ? (
                    <button
                      className={styles.receiptBtn}
                      onClick={() => abrirComprovante(m)}
                    >
                      <Download size={14} /> Recibo
                    </button>
                  ) : (
                    <button
                      className={styles.payBtn}
                      onClick={() => abrirPagamento(m)}
                    >
                      Pagar
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <Modal
        open={!!paying}
        onClose={() => setPaying(null)}
        title="Pagamento via PIX"
      >
        {paying && (
          <PixContent
            mensalidade={paying}
            onPaid={aposPagar}
            onClose={() => setPaying(null)}
          />
        )}
      </Modal>

      <Modal
        open={!!recibo}
        onClose={() => setRecibo(null)}
        title="Comprovante"
      >
        {recibo && active && (
          <ReciboContent mensalidade={recibo} crianca={active} />
        )}
      </Modal>
    </div>
  );
}
