"use client";

import { useRouter } from "next/navigation";
import { CabecalhoInterno, EstadoDaTela, Skeleton } from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { ReciboContent } from "./ReciboContent";
import { useMensalidades } from "./useMensalidades";
import styles from "./responsavel.module.css";

export function FinanceiroComprovanteScreen({
  mensalidadeId,
}: {
  mensalidadeId: string;
}) {
  useTelaInterna();
  const router = useRouter();
  const { active, meses, carregando } = useMensalidades();

  const mensalidade = meses?.find((m) => m._id === mensalidadeId) ?? null;

  function voltar() {
    router.back();
  }

  return (
    <div>
      <CabecalhoInterno
        titulo="Comprovante"
        sub={active?.nome}
        onVoltar={voltar}
      />

      <div className={styles.detailCard}>
        {carregando ? (
          <div role="status" aria-label="Carregando…" style={{ width: "100%" }}>
            <Skeleton
              width="100%"
              height={96}
              radius={18}
              style={{ marginBottom: 18 }}
            />
            <Skeleton width="45%" height={13} style={{ marginBottom: 8 }} />
            <Skeleton width="60%" height={26} />
          </div>
        ) : mensalidade && active ? (
          <ReciboContent mensalidade={mensalidade} crianca={active} />
        ) : (
          <EstadoDaTela selo="Não encontrado">
            Esse comprovante não está mais disponível.
          </EstadoDaTela>
        )}
      </div>
    </div>
  );
}
