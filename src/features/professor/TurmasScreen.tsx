"use client";

import { School } from "lucide-react";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { NotificationOnboarding } from "@/features/notificacoes/NotificationOnboarding";
import { EscolherTurma } from "./EscolherTurma";
import { useNomeDoProfessor } from "./useNomeDoProfessor";
import styles from "./professor.module.css";

export function TurmasScreen() {
  usePageTitle("Minhas turmas", useNomeDoProfessor());

  return (
    <div>
      <NotificationOnboarding />
      <EscolherTurma
        icone={<School size={26} />}
        detalhe={({ agendasPendentes: pendentes }) => (
          <span
            className={`${styles.pill} ${pendentes ? styles.pillPend : styles.pillDone}`}
          >
            {pendentes
              ? `${pendentes} pendente${pendentes > 1 ? "s" : ""}`
              : "Tudo em dia"}
          </span>
        )}
      />
    </div>
  );
}
