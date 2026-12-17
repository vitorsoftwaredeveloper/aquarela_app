import type { CSSProperties } from "react";
import { AlertCircle } from "lucide-react";
import styles from "./MensagemErro.module.css";

export function MensagemErro({
  mensagem,
  style,
}: {
  mensagem: string | null;
  style?: CSSProperties;
}) {
  if (!mensagem) return null;
  return (
    <div className={styles.erro} style={style} role="alert">
      <AlertCircle size={17} /> <span>{mensagem}</span>
    </div>
  );
}
