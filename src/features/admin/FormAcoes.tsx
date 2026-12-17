import { Button } from "@/components";
import styles from "./admin.module.css";

export function FormAcoes({
  rotulo,
  enviando,
  disabled = false,
  onCancel,
}: {
  rotulo: string;
  enviando: boolean;
  disabled?: boolean;
  onCancel: () => void;
}) {
  return (
    <div className={styles.formActions}>
      <Button type="button" variant="secondary" onClick={onCancel}>
        Cancelar
      </Button>
      <Button type="submit" disabled={enviando || disabled}>
        {enviando ? "Salvando…" : rotulo}
      </Button>
    </div>
  );
}
