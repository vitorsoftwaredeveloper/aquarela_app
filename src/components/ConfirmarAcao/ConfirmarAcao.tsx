"use client";

import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { MensagemErro } from "../MensagemErro/MensagemErro";
import { Modal } from "../Modal/Modal";
import { useAcao } from "@/hooks/useAcao";
import styles from "./ConfirmarAcao.module.css";

interface ConfirmarAcaoProps {
  open: boolean;
  title?: string;
  rotulo?: string;
  rotuloOcupado?: string;
  disabled?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  children: ReactNode;
}

export function ConfirmarAcao({ open, ...confirmacao }: ConfirmarAcaoProps) {
  return open ? <Confirmacao {...confirmacao} /> : null;
}

function Confirmacao({
  title = "Remover",
  rotulo = "Remover",
  rotuloOcupado = "Removendo…",
  disabled = false,
  onClose,
  onConfirm,
  children,
}: Omit<ConfirmarAcaoProps, "open">) {
  const { ocupado, erro, executar } = useAcao();

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={() =>
              executar(async () => {
                await onConfirm();
                onClose();
              })
            }
            disabled={ocupado || disabled}
          >
            {ocupado ? rotuloOcupado : rotulo}
          </Button>
        </>
      }
    >
      <div className={styles.texto}>{children}</div>
      <MensagemErro mensagem={erro} style={{ marginTop: 14 }} />
    </Modal>
  );
}
