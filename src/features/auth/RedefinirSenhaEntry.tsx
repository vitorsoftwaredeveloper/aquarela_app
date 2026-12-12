"use client";

import dynamic from "next/dynamic";
import { RecadoCard } from "./RecadoCard";
import styles from "./recado.module.css";

export const RedefinirSenhaEntry = dynamic(
  () => import("./RedefinirSenhaScreen").then((m) => m.RedefinirSenhaScreen),
  {
    ssr: false,
    loading: () => (
      <RecadoCard greeting="Oi!" message={null} stageKey="loading">
        <div className={styles.placeholder} />
      </RecadoCard>
    ),
  },
);
