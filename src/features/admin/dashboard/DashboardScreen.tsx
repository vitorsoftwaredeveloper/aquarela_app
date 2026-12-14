"use client";

import {
  Baby,
  Cake,
  GraduationCap,
  School,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { Skeleton } from "@/components";
import { useAuth } from "@/contexts/AuthContext";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { NotificationOnboarding } from "@/features/notificacoes/NotificationOnboarding";
import { CriancasAdminService } from "@/services/criancasAdmin";
import { FinanceiroAdminService } from "@/services/financeiroAdminService";
import { ProfessoresService } from "@/services/professores";
import { TurmasService } from "@/services/turmas";
import { formatBRL } from "@/types/financeiro";
import { ehAniversarioHoje } from "@/types/criancaCadastro";
import { podeVerFinanceiro } from "@/types/user";
import { ErrorState } from "../ListState";
import { BalancoChart } from "./BalancoChart";
import adminStyles from "../admin.module.css";
import styles from "./dashboard.module.css";

export function DashboardScreen() {
  const { user } = useAuth();
  return podeVerFinanceiro(user?.role) ? (
    <DashboardFinanceiro />
  ) : (
    <DashboardEscola />
  );
}

function ehAniversarioNoMes(dataNascimento: string): boolean {
  if (!dataNascimento) return false;
  const mesAtual = String(new Date().getMonth() + 1).padStart(2, "0");
  return dataNascimento.slice(5, 7) === mesAtual;
}

function DashboardEscola() {
  usePageTitle("Dashboard", "Visão geral da escola.");

  const { data, loading, error, reload } = useFetch(async () => {
    const [criancas, turmas, professores] = await Promise.all([
      CriancasAdminService.list(),
      TurmasService.list(),
      ProfessoresService.list(),
    ]);
    const criancasSemTurma = criancas.filter((c) => !c.turmaId).length;
    return {
      criancasAtivas: criancas.length,
      criancasSemTurma,
      turmas: turmas.length,
      professores: professores.length,
      aniversariantesMes: criancas.filter((c) =>
        ehAniversarioNoMes(c.dataNascimento),
      ).length,
      aniversariantes: criancas
        .filter((c) => ehAniversarioHoje(c.dataNascimento))
        .map((c) => c.nome),
    };
  });

  return (
    <div className={adminStyles.page}>
      <NotificationOnboarding spacious />

      {loading ? (
        <DashboardSkeleton semGrafico />
      ) : error || !data ? (
        <div className={adminStyles.card}>
          <ErrorState message={error ?? "Sem dados."} onRetry={reload} />
        </div>
      ) : (
        <>
          <AniversarioCard nomes={data.aniversariantes} />

          <div className={styles.kpiRow}>
            <Kpi
              label="Crianças ativas"
              value={String(data.criancasAtivas)}
              icon={<Baby size={16} />}
              bg="var(--r-grass)"
              fg="var(--r-ink)"
              foot={
                data.criancasSemTurma > 0
                  ? `${data.criancasSemTurma} sem turma`
                  : "todas com turma"
              }
            />
            <Kpi
              label="Turmas"
              value={String(data.turmas)}
              icon={<School size={16} />}
              bg="var(--r-sun)"
              fg="var(--r-ink)"
              foot="cadastradas"
            />
            <Kpi
              label="Professores"
              value={String(data.professores)}
              icon={<GraduationCap size={16} />}
              bg="var(--r-sky)"
              fg="var(--r-ink)"
              foot="cadastrados"
            />
            <Kpi
              label="Aniversariantes do mês"
              value={String(data.aniversariantesMes)}
              icon={<Cake size={16} />}
              bg="var(--r-care)"
              fg="var(--r-board)"
              foot={
                data.aniversariantes.length > 0
                  ? `${data.aniversariantes.length} hoje`
                  : "nenhum hoje"
              }
            />
          </div>
        </>
      )}
    </div>
  );
}

function AniversarioCard({ nomes }: { nomes: string[] }) {
  if (nomes.length === 0) return null;
  return (
    <div className={styles.birthdayCard}>
      <span className={styles.birthdayIcon}>
        <Cake size={16} />
      </span>
      <span>
        {nomes.length === 1
          ? `Hoje é aniversário de ${nomes[0]}! 🎉`
          : `Hoje é aniversário de ${nomes.length} crianças: ${nomes.join(", ")} 🎉`}
      </span>
    </div>
  );
}

function DashboardFinanceiro() {
  usePageTitle("Dashboard", "Visão geral do mês e dos últimos 12 meses.");

  // `/financeiro/balanco` não devolve inadimplentes/crianças ativas/turmas —
  // esses contadores vêm de endpoints dedicados, não do resumo do balanço.
  const { data, loading, error, reload } = useFetch(async () => {
    const [balanco, inadimplentes, criancas, turmas] = await Promise.all([
      FinanceiroAdminService.getBalanco(),
      FinanceiroAdminService.getInadimplentes(),
      CriancasAdminService.list(),
      TurmasService.list(),
    ]);
    return {
      ...balanco,
      resumo: {
        ...balanco.resumo,
        inadimplentes: inadimplentes.length,
        criancasAtivas: criancas.length,
        turmas: turmas.length,
      },
      aniversariantes: criancas
        .filter((c) => ehAniversarioHoje(c.dataNascimento))
        .map((c) => c.nome),
    };
  });

  return (
    <div className={adminStyles.page}>
      <NotificationOnboarding spacious />

      {loading ? (
        <DashboardSkeleton />
      ) : error || !data ? (
        <div className={adminStyles.card}>
          <ErrorState message={error ?? "Sem dados."} onRetry={reload} />
        </div>
      ) : (
        <>
          <AniversarioCard nomes={data.aniversariantes} />

          <div className={styles.kpiRow}>
            <Kpi
              label="Entradas do mês"
              value={formatBRL(data.resumo.entradasMes)}
              icon={<TrendingUp size={16} />}
              bg="var(--r-grass)"
              fg="var(--r-ink)"
              foot="regime de caixa — data do pagamento"
            />
            <Kpi
              label="Despesas do mês"
              value={formatBRL(data.resumo.despesasMes)}
              icon={<TrendingDown size={16} />}
              bg="var(--r-sun)"
              fg="var(--r-ink)"
              foot="lançamentos do período"
            />
            <Kpi
              label="Saldo do mês"
              value={formatBRL(
                data.resumo.entradasMes - data.resumo.despesasMes,
              )}
              icon={<Wallet size={16} />}
              bg="var(--r-sky)"
              fg="var(--r-ink)"
              foot="entradas − despesas"
            />
            <Kpi
              label="Inadimplentes"
              value={String(data.resumo.inadimplentes)}
              icon={<TriangleAlert size={16} />}
              bg="var(--r-care)"
              fg="var(--r-board)"
              foot={`${data.resumo.criancasAtivas} crianças ativas · ${data.resumo.turmas} turmas`}
            />
          </div>

          <BalancoChart />
        </>
      )}
    </div>
  );
}

function DashboardSkeleton({ semGrafico = false }: { semGrafico?: boolean }) {
  return (
    <div role="status" aria-label="Carregando…">
      <div className={styles.kpiRow}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.kpi}>
            <div className={styles.kpiHead}>
              <Skeleton width={40} height={40} radius={12} />
              <Skeleton width="60%" height={11} />
            </div>
            <Skeleton width="70%" height={26} style={{ marginBottom: 5 }} />
            <Skeleton width="85%" height={11} />
          </div>
        ))}
      </div>

      {!semGrafico && (
        <div className={styles.chartFigure}>
          <div className={styles.chartHead}>
            <div>
              <Skeleton width={160} height={16} style={{ marginBottom: 6 }} />
              <Skeleton width={120} height={11} />
            </div>
            <Skeleton width={140} height={12} />
          </div>
          <Skeleton width="100%" height={180} radius="var(--radius-md)" />
        </div>
      )}
    </div>
  );
}

function Kpi({
  label,
  value,
  icon,
  bg,
  fg,
  foot,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  bg: string;
  fg: string;
  foot: string;
}) {
  return (
    <div className={styles.kpi}>
      <div className={styles.kpiHead}>
        <span className={styles.kpiIcon} style={{ background: bg, color: fg }}>
          {icon}
        </span>
        {label}
      </div>
      <div className={styles.kpiValue}>{value}</div>
      <div className={styles.kpiFoot}>{foot}</div>
    </div>
  );
}
