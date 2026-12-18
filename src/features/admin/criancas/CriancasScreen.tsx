"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Printer,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import { Badge, Button, ConfirmarAcao, Select } from "@/components";
import { useAuth } from "@/contexts/AuthContext";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { CriancasService } from "@/services/criancas";
import { FinanceiroAdminService } from "@/services/financeiroAdminService";
import { TurmasService } from "@/services/turmas";
import {
  idadeEmAnos,
  textoIdade,
  type CriancaCadastro,
} from "@/types/criancaCadastro";
import { podeVerFinanceiro } from "@/types/user";
import { AcoesDaLinha, BotaoDaLinha } from "../AcoesDaLinha";
import { AcoesDaPagina, BotaoAdicionar, Listagem } from "../ListState";
import { useBuscaPorNome } from "../useBuscaPorNome";
import {
  BuscaDeCrianca,
  listaDeCriancasVazia,
  ResponsavelPrincipal,
} from "./BuscaDeCrianca";
import styles from "../admin.module.css";

const NOVA_CRIANCA = "/admin/criancas/nova";

export function CriancasScreen() {
  const { user } = useAuth();
  const verFinanceiro = podeVerFinanceiro(user?.role);
  usePageTitle(
    "Crianças",
    `Cadastro completo: identificação, responsáveis, saúde e ${
      verFinanceiro ? "financeiro" : "plano"
    }.`,
  );

  const router = useRouter();
  const cadastros = useFetch(() => CriancasService.listCadastros());
  const { busca, setBusca, encontrados } = useBuscaPorNome(
    cadastros.data ?? [],
  );
  const inadimplentes = useFetch(
    () =>
      verFinanceiro
        ? FinanceiroAdminService.getInadimplentes()
        : Promise.resolve([]),
    [verFinanceiro],
  );
  const idsInadimplentes = new Set(inadimplentes.data?.map((i) => i.criancaId));
  const [removendo, setRemovendo] = useState<CriancaCadastro | null>(null);
  const [movendo, setMovendo] = useState<CriancaCadastro | null>(null);

  return (
    <div className={styles.page}>
      <AcoesDaPagina>
        <Button
          variant="secondary"
          onClick={() => router.push("/admin/criancas/ficha-em-branco")}
        >
          <Printer size={18} />
          Ficha
        </Button>
        <BotaoAdicionar onClick={() => router.push(NOVA_CRIANCA)} />
      </AcoesDaPagina>

      {!cadastros.loading && !!cadastros.data?.length && (
        <div style={{ marginBottom: 16, maxWidth: 340 }}>
          <BuscaDeCrianca busca={busca} onChange={setBusca} />
        </div>
      )}

      <Listagem
        consulta={cadastros}
        itens={encontrados}
        colunas={[
          "Criança",
          "Turma",
          "Responsável",
          "Saúde",
          ...(verFinanceiro ? ["Financeiro"] : []),
        ]}
        vazia={{
          ...listaDeCriancasVazia(
            busca,
            "Cadastre a primeira criança para começar a registrar agendas.",
          ),
          onAdicionar: busca ? undefined : () => router.push(NOVA_CRIANCA),
        }}
        linha={(c) => {
          const idade = idadeEmAnos(c.dataNascimento);
          const alergias = c.saude?.alergias ?? [];
          return (
            <tr key={c._id}>
              <td>
                <div className={styles.cellName}>{c.nome}</div>
                <div className={styles.cellSub}>
                  {idade !== null ? textoIdade(idade) : "—"}
                </div>
              </td>
              <td>{c.turmaNome ?? "—"}</td>
              <td>
                <ResponsavelPrincipal
                  responsavel={c.responsaveis?.[0]}
                  className={styles.cellSub}
                />
              </td>
              <td>
                {alergias.length > 0 ? (
                  <Badge tone="danger">
                    <ShieldAlert size={12} /> {alergias.join(", ")}
                  </Badge>
                ) : (
                  <span className={styles.cellSub}>—</span>
                )}
              </td>
              {verFinanceiro && (
                <td>
                  {idsInadimplentes.has(c._id) ? (
                    <Badge tone="danger">
                      <TriangleAlert size={12} /> Inadimplente
                    </Badge>
                  ) : (
                    <span className={styles.cellSub}>—</span>
                  )}
                </td>
              )}
              <td>
                <AcoesDaLinha
                  nome={c.nome}
                  onEditar={() => router.push(`/admin/criancas/${c._id}`)}
                  onRemover={() => setRemovendo(c)}
                >
                  <BotaoDaLinha
                    dica="Mover de turma"
                    descricao={`Mover ${c.nome} de turma`}
                    onClick={() => setMovendo(c)}
                  >
                    <ArrowLeftRight size={16} />
                  </BotaoDaLinha>
                  <BotaoDaLinha
                    dica="Imprimir ficha"
                    descricao={`Imprimir ficha de ${c.nome}`}
                    onClick={() =>
                      router.push(`/admin/criancas/${c._id}/ficha`)
                    }
                  >
                    <Printer size={16} />
                  </BotaoDaLinha>
                </AcoesDaLinha>
              </td>
            </tr>
          );
        }}
      />

      {movendo && (
        <MoverDeTurma
          crianca={movendo}
          onClose={() => setMovendo(null)}
          onMovida={cadastros.reload}
        />
      )}

      <ConfirmarAcao
        open={!!removendo}
        onClose={() => setRemovendo(null)}
        onConfirm={async () => {
          if (!removendo) return;
          await CriancasService.remove(removendo._id);
          cadastros.reload();
        }}
      >
        Remover <b>{removendo?.nome}</b> em definitivo? Apaga o histórico junto
        (agenda, mensalidades, pagamentos) e não dá para desfazer.
      </ConfirmarAcao>
    </div>
  );
}

function MoverDeTurma({
  crianca,
  onClose,
  onMovida,
}: {
  crianca: CriancaCadastro;
  onClose: () => void;
  onMovida: () => void;
}) {
  const turmas = useFetch(() => TurmasService.list());
  const [turmaId, setTurmaId] = useState(crianca.turmaId ?? "");

  return (
    <ConfirmarAcao
      open
      title="Mover de turma"
      rotulo="Mover"
      rotuloOcupado="Movendo…"
      disabled={!turmaId || turmaId === crianca.turmaId}
      onClose={onClose}
      onConfirm={async () => {
        await CriancasService.moverTurma(crianca._id, turmaId);
        onMovida();
      }}
    >
      <p style={{ marginBottom: 14 }}>
        Mover <b>{crianca.nome}</b> para outra turma. O vínculo anterior é
        substituído; agenda e histórico não são afetados.
      </p>
      <Select
        label="Nova turma"
        placeholder={turmas.loading ? "Carregando…" : "Selecione a turma"}
        options={(turmas.data ?? []).map((t) => ({
          value: t._id,
          label: t.nome,
        }))}
        disabled={turmas.loading}
        value={turmaId}
        onChange={(e) => setTurmaId(e.target.value)}
      />
    </ConfirmarAcao>
  );
}
