import type { ReactNode } from "react";
import { AlertCircle, Plus } from "lucide-react";
import { Button, Skeleton } from "@/components";
import styles from "./admin.module.css";

const LINHAS_DO_SKELETON = 5;

export function TableSkeleton({ columns }: { columns: number }) {
  return (
    <div className={styles.tableWrap} role="status" aria-label="Carregando…">
      <table className={styles.table}>
        <tbody>
          {Array.from({ length: LINHAS_DO_SKELETON }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: columns }).map((_, c) => (
                <td key={c}>
                  <Skeleton
                    height={13}
                    width={c === 0 ? "72%" : c === columns - 1 ? "40%" : "58%"}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className={styles.state} role="alert">
      <span
        className={styles.stateIcon}
        style={{ color: "var(--color-danger)" }}
      >
        <AlertCircle size={24} />
      </span>
      <div className={styles.stateTitle}>Não foi possível carregar</div>
      <p className={styles.stateText}>{message}</p>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Repetir
      </Button>
    </div>
  );
}

interface ListaVazia {
  icon: ReactNode;
  title: string;
  text: string;
  onAdicionar?: () => void;
}

function EmptyState({ icon, title, text, onAdicionar }: ListaVazia) {
  return (
    <div className={styles.state}>
      <span className={styles.stateIcon}>{icon}</span>
      <div className={styles.stateTitle}>{title}</div>
      <p className={styles.stateText}>{text}</p>
      {onAdicionar && <BotaoAdicionar size="sm" onClick={onAdicionar} />}
    </div>
  );
}

export function BotaoAdicionar({
  size = "md",
  onClick,
}: {
  size?: "sm" | "md";
  onClick: () => void;
}) {
  return (
    <Button size={size} onClick={onClick}>
      <Plus size={size === "sm" ? 16 : 18} />
      Adicionar
    </Button>
  );
}

export function AcoesDaPagina({ children }: { children: ReactNode }) {
  return (
    <div className={styles.pageHead}>
      <div className={styles.pageHeadActions}>{children}</div>
    </div>
  );
}

interface Consulta {
  loading: boolean;
  error: string | null;
  reload: () => void;
}

interface CartaoDaListaProps {
  consulta: Consulta;
  quantidade: number;
  colunas: number;
  vazia: ListaVazia;
  children: ReactNode;
}

export function CartaoDaLista({
  consulta,
  quantidade,
  colunas,
  vazia,
  children,
}: CartaoDaListaProps) {
  return (
    <div className={styles.card}>
      {consulta.loading ? (
        <TableSkeleton columns={colunas} />
      ) : consulta.error ? (
        <ErrorState message={consulta.error} onRetry={consulta.reload} />
      ) : quantidade === 0 ? (
        <EmptyState {...vazia} />
      ) : (
        <div className={styles.tableWrap}>{children}</div>
      )}
    </div>
  );
}

interface ListagemProps<T> {
  consulta: Consulta;
  itens: T[];
  colunas: string[];
  comAcoes?: boolean;
  vazia: ListaVazia;
  linha: (item: T) => ReactNode;
}

export function Listagem<T>({
  consulta,
  itens,
  colunas,
  comAcoes = true,
  vazia,
  linha,
}: ListagemProps<T>) {
  return (
    <CartaoDaLista
      consulta={consulta}
      quantidade={itens.length}
      colunas={colunas.length + (comAcoes ? 1 : 0)}
      vazia={vazia}
    >
      <table className={styles.table}>
        <thead>
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna}>{coluna}</th>
            ))}
            {comAcoes && <th aria-label="Ações" />}
          </tr>
        </thead>
        <tbody>{itens.map(linha)}</tbody>
      </table>
    </CartaoDaLista>
  );
}
