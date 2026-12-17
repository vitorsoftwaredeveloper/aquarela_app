import { Moon, Trash2 } from "lucide-react";
import type { FormularioDaAgenda } from "./formulario";
import { Secao } from "./Secao";
import styles from "../professor.module.css";

type Sonecas = FormularioDaAgenda["sonecas"];

const SONECA_COMUM = { inicio: "12:30", fim: "14:00" };

export function SecaoDeSono({
  sonecas,
  onChange,
}: {
  sonecas: Sonecas;
  onChange: (sonecas: Sonecas) => void;
}) {
  function horario(i: number, campo: "inicio" | "fim", rotulo: string) {
    return (
      <input
        type="time"
        className={styles.timeInput}
        value={sonecas[i][campo]}
        onChange={(e) =>
          onChange(
            sonecas.map((s, j) =>
              j === i ? { ...s, [campo]: e.target.value } : s,
            ),
          )
        }
        aria-label={`${rotulo} da soneca ${i + 1}`}
      />
    );
  }

  return (
    <Secao icone={Moon} titulo="Sono">
      {sonecas.length > 0 && (
        <div className={styles.sleepBlock}>
          {sonecas.map((_, i) => (
            <div key={i} className={styles.sleepRow}>
              {horario(i, "inicio", "Início")}
              <span className={styles.sleepSep}>até</span>
              {horario(i, "fim", "Fim")}
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => onChange(sonecas.filter((_, j) => j !== i))}
                aria-label={`Remover soneca ${i + 1}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        className={styles.addBtn}
        onClick={() => onChange([...sonecas, SONECA_COMUM])}
      >
        + adicionar {sonecas.length > 0 ? "outra soneca" : "soneca"}
      </button>
    </Secao>
  );
}
