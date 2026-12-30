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
import { FinanceiroAdminService } from "@/services/financeiroAdminService";
import { ProfessoresService } from "@/services/professores";
import { TurmasService } from "@/services/turmas";
import {
  ehAniversarioHoje,
  type CriancaCadastro,
} from "@/types/criancaCadastro";
import { anoAtual, hojeISO } from "@/utils/data";
import { podeVerFinanceiro } from "@/types/user";
import { formatBRL } from "@/utils/moeda";
import { CriancasService } from "@/services/criancas";
import { ErrorState } from "../ListState";
import { aniversariantesDoMes } from "./aniversariantes";
import { BalancoChart } from "./BalancoChart";
import { CalendarioAniversariantes } from "./CalendarioAniversariantes";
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

const mesAtualISO = () => hojeISO().slice(5, 7);

const nomesDosAniversariantes = (criancas: CriancaCadastro[]): string[] =>
  criancas
    .filter((c) => ehAniversarioHoje(c.dataNascimento))
    .map((c) => c.nome);

function DashboardEscola() {
  usePageTitle("Dashboard", "Visão geral da escola.");

  const { data, loading, error, reload } = useFetch(async () => {
    const [criancas, turmas, professores] = await Promise.all([
      CriancasService.listCadastros(),
      TurmasService.list(),
      ProfessoresService.list(),
    ]);
    const criancasSemTurma = criancas.filter((c) => !c.turmaId).length;
    return {
      criancasAtivas: criancas.length,
      criancasSemTurma,
      turmas: turmas.length,
      professores: professores.length,
      aniversariantesMes: aniversariantesDoMes(criancas, hojeISO()),
      aniversariantes: nomesDosAniversariantes(criancas),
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
              value={String(data.aniversariantesMes.length)}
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

          <CalendarioAniversariantes
            aniversariantes={data.aniversariantesMes}
          />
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

  const { data, loading, error, reload } = useFetch(async () => {
    const [meses, inadimplentes, criancas, turmas] = await Promise.all([
      FinanceiroAdminService.getBalanco(anoAtual()),
      FinanceiroAdminService.getInadimplentes(),
      CriancasService.listCadastros(),
      TurmasService.list(),
    ]);
    const mesAtual = meses.find((m) => m.mes === Number(mesAtualISO()));
    return {
      entradas: mesAtual?.entradas ?? 0,
      despesas: mesAtual?.despesas ?? 0,
      inadimplentes: inadimplentes.length,
      criancasAtivas: criancas.length,
      turmas: turmas.length,
      aniversariantesMes: aniversariantesDoMes(criancas, hojeISO()),
      aniversariantes: nomesDosAniversariantes(criancas),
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
              value={formatBRL(data.entradas)}
              icon={<TrendingUp size={16} />}
              bg="var(--r-grass)"
              fg="var(--r-ink)"
              foot="regime de caixa — data do pagamento"
            />
            <Kpi
              label="Despesas do mês"
              value={formatBRL(data.despesas)}
              icon={<TrendingDown size={16} />}
              bg="var(--r-sun)"
              fg="var(--r-ink)"
              foot="lançamentos do período"
            />
            <Kpi
              label="Saldo do mês"
              value={formatBRL(data.entradas - data.despesas)}
              icon={<Wallet size={16} />}
              bg="var(--r-sky)"
              fg="var(--r-ink)"
              foot="entradas − despesas"
            />
            <Kpi
              label="Inadimplentes"
              value={String(data.inadimplentes)}
              icon={<TriangleAlert size={16} />}
              bg="var(--r-care)"
              fg="var(--r-board)"
              foot={`${data.criancasAtivas} crianças ativas · ${data.turmas} turmas`}
            />
          </div>

          <CalendarioAniversariantes
            aniversariantes={data.aniversariantesMes}
          />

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
