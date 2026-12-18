"use client";

import { useRouter } from "next/navigation";
import { CabecalhoInterno, EstadoDaTela, Skeleton } from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { PixContent } from "./PixContent";
import { useMensalidades } from "./useMensalidades";
import styles from "./responsavel.module.css";

export function FinanceiroPixScreen({
  mensalidadeId,
}: {
  mensalidadeId: string;
}) {
  useTelaInterna();
  const router = useRouter();
  const { active, meses, carregando, aposPagar } = useMensalidades();

  const mensalidade = meses?.find((m) => m._id === mensalidadeId) ?? null;

  function voltar() {
    router.back();
  }

  return (
    <div>
      <CabecalhoInterno
        titulo="Pagamento via PIX"
        sub={active?.nome}
        onVoltar={voltar}
      />

      <div className={styles.detailCard}>
        {carregando ? (
          <div role="status" aria-label="Carregando…" style={{ width: "100%" }}>
            <Skeleton
              width="55%"
              height={13}
              style={{ margin: "0 auto 16px" }}
            />
            <Skeleton
              width={188}
              height={188}
              radius={18}
              style={{ margin: "0 auto" }}
            />
          </div>
        ) : mensalidade ? (
          <PixContent
            mensalidade={mensalidade}
            onPaid={aposPagar}
            onClose={voltar}
          />
        ) : (
          <EstadoDaTela selo="Não encontrada">
            Essa mensalidade não está mais disponível para pagamento.
          </EstadoDaTela>
        )}
      </div>
    </div>
  );
}
