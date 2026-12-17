import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Tooltip } from "@/components";
import styles from "./admin.module.css";

export function BotaoDaLinha({
  dica,
  descricao,
  perigo = false,
  onClick,
  children,
}: {
  dica: string;
  descricao: string;
  perigo?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip label={dica}>
      <button
        className={
          perigo ? `${styles.iconBtn} ${styles.iconBtnDanger}` : styles.iconBtn
        }
        onClick={onClick}
        aria-label={descricao}
      >
        {children}
      </button>
    </Tooltip>
  );
}

export function AcoesDaLinha({
  nome,
  onEditar,
  onRemover,
  children,
}: {
  nome: string;
  onEditar: () => void;
  onRemover: () => void;
  children?: ReactNode;
}) {
  return (
    <div className={styles.rowActions}>
      <BotaoDaLinha
        dica="Editar"
        descricao={`Editar ${nome}`}
        onClick={onEditar}
      >
        <Pencil size={16} />
      </BotaoDaLinha>
      {children}
      <BotaoDaLinha
        dica="Remover"
        descricao={`Remover ${nome}`}
        perigo
        onClick={onRemover}
      >
        <Trash2 size={16} />
      </BotaoDaLinha>
    </div>
  );
}
