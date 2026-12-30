import { Cake } from "lucide-react";
import { hojeISO, MESES } from "@/utils/data";
import { diasDoCalendario, type Aniversariante } from "./aniversariantes";
import styles from "./aniversariantes.module.css";

const DIAS_DA_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

const textoDoTotal = (total: number): string =>
  total === 1 ? "1 aniversariante" : `${total} aniversariantes`;

export function CalendarioAniversariantes({
  aniversariantes,
}: {
  aniversariantes: Aniversariante[];
}) {
  const hoje = hojeISO();
  const mes = Number(hoje.slice(5, 7));
  const diaDeHoje = Number(hoje.slice(8, 10));
  const diasComFesta = new Set(aniversariantes.map(({ dia }) => dia));

  const classeDoDia = (dia: number) =>
    [
      styles.dia,
      diasComFesta.has(dia) && styles.festa,
      dia === diaDeHoje && styles.hoje,
    ]
      .filter(Boolean)
      .join(" ");

  return (
    <section className={styles.painel} aria-labelledby="titulo-aniversariantes">
      <div className={styles.cabecalho}>
        <span className={styles.icone}>
          <Cake size={16} />
        </span>
        <h2 id="titulo-aniversariantes" className={styles.titulo}>
          Aniversariantes de {MESES[mes - 1].toLowerCase()}
        </h2>
        {aniversariantes.length > 0 && (
          <span className={styles.total}>
            {textoDoTotal(aniversariantes.length)}
          </span>
        )}
      </div>

      <div className={styles.conteudo}>
        <div className={styles.grade} aria-hidden="true">
          {DIAS_DA_SEMANA.map((letra, i) => (
            <span key={`semana-${i}`} className={styles.semana}>
              {letra}
            </span>
          ))}
          {diasDoCalendario(hoje).map((dia, i) =>
            dia === null ? (
              <span key={`vazio-${i}`} />
            ) : (
              <span key={dia} className={classeDoDia(dia)}>
                {dia}
              </span>
            ),
          )}
        </div>

        {aniversariantes.length === 0 ? (
          <p className={styles.vazio}>Nenhum aniversariante este mês.</p>
        ) : (
          <ul className={styles.lista}>
            {aniversariantes.map(({ id, nome, dia }) => (
              <li key={id} className={styles.item}>
                <span className={styles.numero}>{dia}</span>
                <span className={styles.nome}>{nome}</span>
                {dia === diaDeHoje && <span className={styles.selo}>Hoje</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
