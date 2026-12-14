import { Pill, QrCode, TriangleAlert } from "lucide-react";
import { AGENDA_EXEMPLO, RECURSOS } from "./landing.data";
import styles from "./landing.module.css";

function Pin({ n }: { n: number }) {
  return (
    <span className={styles.pin} aria-hidden>
      {n}
    </span>
  );
}

export function Acompanhar() {
  return (
    <section
      id="acompanhar"
      className={styles.section}
      aria-labelledby="acompanhar-title"
    >
      <div className={styles.split}>
        <div className={styles.splitCopy}>
          <h2 id="acompanhar-title" className={styles.h2}>
            Tudo o que acontece, no seu celular.
          </h2>
          <p className={styles.sectionLead}>
            Sem caderninho de recados perdido na mochila. Esta é a agenda que a
            família abre no fim do dia.
          </p>
          <ol className={styles.recursos}>
            {RECURSOS.map((r, i) => (
              <li key={r.titulo} className={styles.recurso}>
                <Pin n={i + 1} />
                <div>
                  <h3 className={styles.recursoTitle}>{r.titulo}</h3>
                  <p className={styles.recursoText}>{r.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <figure
          className={styles.sheet}
          aria-label="Exemplo da agenda do dia vista pela família"
        >
          <div className={styles.sheetHead}>
            <div>
              <div className={styles.sheetName}>Lorena</div>
              <div className={styles.sheetMeta}>Turma Girassol · terça-feira</div>
            </div>
            <span className={styles.sheetTag}>Agenda do dia</span>
          </div>
          <div className={styles.careBand}>
            <Pin n={2} />
            <span className={styles.careItem}>
              <TriangleAlert size={16} strokeWidth={2.6} aria-hidden />
              Alergia: amendoim
            </span>
            <span className={styles.careItem}>
              <Pill size={16} strokeWidth={2.6} aria-hidden />
              Medicação: xarope às 14h15
            </span>
          </div>
          <ol className={styles.sheetList}>
            {AGENDA_EXEMPLO.map((l) => {
              const Icon = l.icon;
              return (
                <li key={l.hora} className={styles.sheetRow}>
                  {l.pin && <Pin n={l.pin} />}
                  <span className={styles.sheetTime}>{l.hora}</span>
                  <span className={styles.sheetIcon} aria-hidden>
                    <Icon size={18} strokeWidth={2.4} />
                  </span>
                  <span>
                    <strong>{l.titulo}</strong>
                    <span className={styles.sheetDetail}>{l.detalhe}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <div className={styles.pixRow}>
            <Pin n={4} />
            <QrCode size={18} strokeWidth={2.4} aria-hidden />
            <span>
              <strong>Mensalidade de dezembro</strong> · paga no PIX
            </span>
          </div>
          <figcaption className={styles.sheetNote}>
            <span className={styles.hand}>Dia ótimo, participou de tudo!</span>
            <span className={styles.handSign}>Prof. Alice</span>
          </figcaption>
          <span className={styles.sheetExample}>exemplo</span>
        </figure>
      </div>
    </section>
  );
}
