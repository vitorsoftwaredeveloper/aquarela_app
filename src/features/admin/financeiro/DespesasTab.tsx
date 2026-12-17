"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Receipt } from "lucide-react";
import {
  Badge,
  ConfirmarAcao,
  DateBRInput,
  Input,
  MensagemErro,
  Modal,
  Select,
} from "@/components";
import { useFetch } from "@/hooks/useFetch";
import { despesaSchema, type DespesaFormData } from "@/schemas/despesa";
import { getApiErrorMessage } from "@/services/apiError";
import { DespesasService } from "@/services/despesas";
import { CATEGORIAS_DESPESA, type Despesa } from "@/types/financeiroAdmin";
import {
  dataBrParaIso,
  formatarDia,
  hojeISO,
  isoParaDataBr,
} from "@/utils/data";
import { exportToPdfTable } from "@/utils/exportPdfTable";
import { exportToXlsx } from "@/utils/exportXlsx";
import { formatBRL } from "@/utils/moeda";
import { AcoesDaLinha } from "../AcoesDaLinha";
import { FormAcoes } from "../FormAcoes";
import { BotaoAdicionar, Listagem } from "../ListState";
import { useCrud } from "../useCrud";
import { BotoesExportar } from "./BotoesExportar";
import styles from "../admin.module.css";

export function DespesasTab() {
  const consulta = useFetch(() => DespesasService.list());
  const crud = useCrud<Despesa>();

  const despesas = consulta.data ?? [];
  const total = despesas.reduce((s, d) => s + d.valor, 0);

  function exportarExcel() {
    exportToXlsx(
      despesas.map((d) => ({
        Data: formatarDia(d.data),
        Descrição: d.descricao,
        Categoria: d.categoria,
        Valor: d.valor,
      })),
      `despesas-${hojeISO()}.xlsx`,
      "Despesas",
    );
  }

  function exportarPdf() {
    exportToPdfTable(
      "Despesas",
      ["Data", "Descrição", "Categoria", "Valor"],
      despesas.map((d) => [
        formatarDia(d.data),
        d.descricao,
        d.categoria,
        formatBRL(d.valor),
      ]),
      `despesas-${hojeISO()}.pdf`,
    );
  }

  return (
    <>
      <div className={styles.toolbar}>
        <span>
          Total lançado:{" "}
          <b style={{ color: "var(--text)" }}>{formatBRL(total)}</b>
        </span>
        <div className={styles.toolbarActions}>
          <BotoesExportar
            onPdf={exportarPdf}
            onExcel={exportarExcel}
            disabled={despesas.length === 0}
          />
          <BotaoAdicionar size="sm" onClick={crud.adicionar} />
        </div>
      </div>

      <Listagem
        consulta={consulta}
        itens={despesas}
        colunas={["Data", "Descrição", "Categoria", "Valor"]}
        vazia={{
          icon: <Receipt size={24} />,
          title: "Nenhuma despesa lançada",
          text: "Registre as despesas para acompanhar o balanço do mês.",
          onAdicionar: crud.adicionar,
        }}
        linha={(d) => (
          <tr key={d._id}>
            <td>{formatarDia(d.data)}</td>
            <td className={styles.cellName}>{d.descricao}</td>
            <td>
              <Badge tone="neutral">{d.categoria}</Badge>
            </td>
            <td>{formatBRL(d.valor)}</td>
            <td>
              <AcoesDaLinha
                nome={d.descricao}
                onEditar={() => crud.editar(d)}
                onRemover={() => crud.pedirRemocao(d)}
              />
            </td>
          </tr>
        )}
      />

      <Modal
        open={crud.formAberto}
        onClose={crud.fecharForm}
        title={crud.editando ? "Editar despesa" : "Nova despesa"}
      >
        <DespesaForm
          despesa={crud.editando}
          onCancel={crud.fecharForm}
          onSaved={() => {
            crud.fecharForm();
            consulta.reload();
          }}
        />
      </Modal>

      <ConfirmarAcao
        open={!!crud.removendo}
        onClose={crud.fecharRemocao}
        onConfirm={async () => {
          if (!crud.removendo) return;
          await DespesasService.remove(crud.removendo._id);
          consulta.reload();
        }}
      >
        Remover <b>{crud.removendo?.descricao}</b> (
        {formatBRL(crud.removendo?.valor ?? 0)})?
      </ConfirmarAcao>
    </>
  );
}

function DespesaForm({
  despesa,
  onCancel,
  onSaved,
}: {
  despesa: Despesa | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DespesaFormData>({
    resolver: yupResolver(despesaSchema),
    defaultValues: despesa
      ? {
          descricao: despesa.descricao,
          categoria: despesa.categoria,
          valor: despesa.valor,
          data: isoParaDataBr(despesa.data),
        }
      : { descricao: "", categoria: "", data: "" },
  });

  async function onSubmit(values: DespesaFormData) {
    setSubmitError(null);
    const payload = { ...values, data: dataBrParaIso(values.data) };
    try {
      await (despesa
        ? DespesasService.update(despesa._id, payload)
        : DespesasService.create(payload));
      onSaved();
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <MensagemErro mensagem={submitError} />
      <Input
        label="Descrição"
        placeholder="Ex.: Compra de alimentos"
        error={errors.descricao?.message}
        {...register("descricao")}
      />
      <Select
        label="Categoria"
        placeholder="Selecione a categoria"
        options={CATEGORIAS_DESPESA.map((c) => ({ value: c, label: c }))}
        error={errors.categoria?.message}
        {...register("categoria")}
      />
      <div className={styles.formRow}>
        <Input
          label="Valor (R$)"
          type="number"
          step="0.01"
          min={0}
          placeholder="0,00"
          error={errors.valor?.message}
          {...register("valor", { valueAsNumber: true })}
        />
        <DateBRInput
          label="Data"
          error={errors.data?.message}
          {...register("data")}
        />
      </div>
      <FormAcoes
        rotulo={despesa ? "Salvar" : "Lançar"}
        enviando={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}
