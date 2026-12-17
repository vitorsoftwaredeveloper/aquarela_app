"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { Button, Modal } from "@/components";
import styles from "./credenciaisModal.module.css";

export interface Credencial {
  nome: string;
  email: string;
  senha: string;
}

interface CredenciaisModalProps {
  title: string;
  credenciais: Credencial[];
  rotuloDaSenha?: string;
  trocaNoLogin?: "primeiro" | "próximo";
  aviso?: string;
  onClose: () => void;
  children: ReactNode;
}

const AVISO_PADRAO =
  'Esta senha aparece só agora e não fica salva. Se perdê-la, use "Esqueci minha senha" após o primeiro acesso ou gere uma nova.';

export function CredenciaisModal({
  title,
  credenciais,
  rotuloDaSenha = "Senha temporária",
  trocaNoLogin = "primeiro",
  aviso = AVISO_PADRAO,
  onClose,
  children,
}: CredenciaisModalProps) {
  return (
    <Modal
      open={credenciais.length > 0}
      onClose={onClose}
      title={title}
      footer={<Button onClick={onClose}>Entendi</Button>}
    >
      <p className={styles.texto}>{children}</p>
      <div className={styles.lista}>
        {credenciais.map((credencial) => (
          <CartaoDeAcesso
            key={credencial.email}
            credencial={credencial}
            rotuloDaSenha={rotuloDaSenha}
            trocaNoLogin={trocaNoLogin}
          />
        ))}
      </div>
      <div className={styles.aviso}>
        <KeyRound size={17} />
        <span>{aviso}</span>
      </div>
    </Modal>
  );
}

function CartaoDeAcesso({
  credencial,
  rotuloDaSenha,
  trocaNoLogin,
}: {
  credencial: Credencial;
  rotuloDaSenha: string;
  trocaNoLogin: string;
}) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    const texto = [
      "Aquarela Kids — dados de acesso",
      `E-mail: ${credencial.email}`,
      `${rotuloDaSenha}: ${credencial.senha}`,
      `Troque a senha no ${trocaNoLogin} login.`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className={styles.cartao}>
      <div className={styles.nome}>{credencial.nome}</div>
      <div className={styles.rotulo}>E-mail</div>
      <div className={styles.valor}>{credencial.email}</div>
      <div className={styles.rotulo}>{rotuloDaSenha}</div>
      <div className={styles.linhaDaSenha}>
        <code className={styles.senha}>{credencial.senha}</code>
        <button
          type="button"
          className={styles.copiar}
          onClick={copiar}
          aria-label={`Copiar e-mail e senha de ${credencial.nome}`}
        >
          {copiado ? <Check size={15} /> : <Copy size={15} />}
          {copiado ? "Copiado" : "Copiar tudo"}
        </button>
      </div>
    </div>
  );
}
