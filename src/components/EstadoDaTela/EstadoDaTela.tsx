import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import styles from "./EstadoDaTela.module.css";

export function EstadoDaTela({
  selo,
  icone,
  acao,
  children,
}: {
  selo?: string;
  icone?: ReactNode;
  acao?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.estado}>
      {selo && <span className={styles.selo}>{selo}</span>}
      {icone}
      <p>{children}</p>
      {acao}
    </div>
  );
}

export function FalhaAoCarregar({
  mensagem,
  onRepetir,
}: {
  mensagem: string;
  onRepetir: () => void;
}) {
  return (
    <div role="alert">
      <EstadoDaTela
        selo="Não carregou"
        acao={
          <Button variant="secondary" size="sm" onClick={onRepetir}>
            Tentar de novo
          </Button>
        }
      >
        {mensagem}
      </EstadoDaTela>
    </div>
  );
}
