import styles from "../professor.module.css";

const COR = {
  padrao: styles.chipOn,
  verde: styles.chipOnGreen,
  vermelho: styles.chipOnRed,
};

export function Chips<T extends string>({
  opcoes,
  marcados,
  onToggle,
  cor = "padrao",
  soltos = false,
}: {
  opcoes: readonly (T | { value: T; label: string })[];
  marcados: readonly (string | null | undefined)[];
  onToggle: (valor: T) => void;
  cor?: keyof typeof COR;
  soltos?: boolean;
}) {
  return (
    <div className={soltos ? styles.chipWrap : styles.chipRow}>
      {opcoes.map((opcao) => {
        const { value, label } =
          typeof opcao === "string" ? { value: opcao, label: opcao } : opcao;
        const marcado = marcados.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={marcado}
            className={`${styles.chip} ${soltos ? styles.chipPill : ""} ${marcado ? COR[cor] : ""}`}
            onClick={() => onToggle(value)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
