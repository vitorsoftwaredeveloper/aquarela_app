import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import styles from "./cadastroCrianca.module.css";

export function Bloco({
  titulo,
  onRemover,
  children,
}: {
  titulo: string;
  onRemover?: () => void;
  children: ReactNode;
}) {
  return (
    <div className={styles.bloco}>
      <div className={styles.blocoTopo}>
        <span className={styles.blocoTitulo}>{titulo}</span>
        {onRemover && (
          <button type="button" className={styles.remover} onClick={onRemover}>
            <Trash2 size={14} /> remover
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function AdicionarBloco({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className={styles.adicionar} onClick={onClick}>
      <Plus size={16} /> {children}
    </button>
  );
}
