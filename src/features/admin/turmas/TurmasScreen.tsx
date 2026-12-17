"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { School } from "lucide-react";
import { ConfirmarAcao, Input, MensagemErro, Modal } from "@/components";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { turmaSchema, type TurmaFormData } from "@/schemas/turma";
import { getApiErrorMessage } from "@/services/apiError";
import { ProfessoresService } from "@/services/professores";
import { TurmasService } from "@/services/turmas";
import { formatFaixa, type Turma } from "@/types/turma";
import { AcoesDaLinha } from "../AcoesDaLinha";
import { FormAcoes } from "../FormAcoes";
import { AcoesDaPagina, BotaoAdicionar, Listagem } from "../ListState";
import { useCrud } from "../useCrud";
import styles from "../admin.module.css";

export function TurmasScreen() {
  usePageTitle(
    "Turmas",
    "Organize as turmas por faixa etária e professora responsável.",
  );

  const turmas = useFetch(() => TurmasService.list());
  const crud = useCrud<Turma>();

  return (
    <div className={styles.page}>
      <AcoesDaPagina>
        <BotaoAdicionar onClick={crud.adicionar} />
      </AcoesDaPagina>

      <Listagem
        consulta={turmas}
        itens={turmas.data ?? []}
        colunas={["Turma", "Faixa etária", "Professor(as)", "Crianças"]}
        vazia={{
          icon: <School size={24} />,
          title: "Nenhuma turma ainda",
          text: "Crie a primeira turma e vincule uma professora responsável.",
          onAdicionar: crud.adicionar,
        }}
        linha={(t) => (
          <tr key={t._id}>
            <td>
              <div className={styles.cellName}>{t.nome}</div>
              {t.descricao && (
                <div className={styles.cellSub}>{t.descricao}</div>
              )}
            </td>
            <td>{formatFaixa(t.faixaEtaria)}</td>
            <td>{t.professores?.map((p) => p.nome).join(", ") || "—"}</td>
            <td>{t.totalCriancas ?? 0}</td>
            <td>
              <AcoesDaLinha
                nome={t.nome}
                onEditar={() => crud.editar(t)}
                onRemover={() => crud.pedirRemocao(t)}
              />
            </td>
          </tr>
        )}
      />

      <Modal
        open={crud.formAberto}
        onClose={crud.fecharForm}
        title={crud.editando ? "Editar turma" : "Nova turma"}
      >
        <TurmaForm
          editing={crud.editando}
          onCancel={crud.fecharForm}
          onSaved={() => {
            crud.fecharForm();
            turmas.reload();
          }}
        />
      </Modal>

      <ConfirmarAcao
        open={!!crud.removendo}
        onClose={crud.fecharRemocao}
        onConfirm={async () => {
          if (!crud.removendo) return;
          await TurmasService.remove(crud.removendo._id);
          turmas.reload();
        }}
      >
        Remover <b>{crud.removendo?.nome}</b>? Se houver crianças vinculadas,
        realoque-as antes (o backend bloqueia a remoção). Avisos, planos de aula
        e eventos do mural da turma, com as fotos, são apagados junto.
      </ConfirmarAcao>
    </div>
  );
}

function TurmaForm({
  editing,
  onCancel,
  onSaved,
}: {
  editing: Turma | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const professores = useFetch(() => ProfessoresService.list());
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TurmaFormData>({
    resolver: yupResolver(turmaSchema),
    defaultValues: editing
      ? {
          nome: editing.nome,
          descricao: editing.descricao ?? "",
          idadeMin: editing.faixaEtaria.min,
          idadeMax: editing.faixaEtaria.max,
          professorIds: editing.professorIds,
        }
      : { nome: "", descricao: "", professorIds: [] },
  });

  const selectedProfessorIds =
    useWatch({ control, name: "professorIds" }) ?? [];
  const noProfessores =
    !professores.loading &&
    !professores.error &&
    (professores.data ?? []).length === 0;

  function toggleProfessor(professorId: string) {
    const next = selectedProfessorIds.includes(professorId)
      ? selectedProfessorIds.filter((id) => id !== professorId)
      : [...selectedProfessorIds, professorId];
    setValue("professorIds", next, { shouldValidate: true });
  }

  async function onSubmit(values: TurmaFormData) {
    setSubmitError(null);
    const payload = {
      nome: values.nome,
      descricao: values.descricao,
      faixaEtaria: { min: values.idadeMin, max: values.idadeMax },
      professorIds: values.professorIds,
    };
    try {
      await (editing
        ? TurmasService.update(editing._id, payload)
        : TurmasService.create(payload));
      onSaved();
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <MensagemErro mensagem={submitError} />
      <Input
        label="Nome da turma"
        placeholder="Ex.: Girassóis"
        error={errors.nome?.message}
        {...register("nome")}
      />
      <Input
        label="Descrição (opcional)"
        placeholder="Ex.: Berçário II — período integral"
        error={errors.descricao?.message}
        {...register("descricao")}
      />
      <div className={styles.formRow}>
        <div>
          <Input
            label="Idade mínima (anos)"
            type="number"
            min={0}
            max={12}
            placeholder="1"
            error={errors.idadeMin?.message}
            {...register("idadeMin", { valueAsNumber: true })}
          />
        </div>
        <div>
          <Input
            label="Idade máxima (anos)"
            type="number"
            min={0}
            max={12}
            placeholder="3"
            error={errors.idadeMax?.message}
            {...register("idadeMax", { valueAsNumber: true })}
          />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span
          style={{ fontSize: 12, fontWeight: 600, color: "var(--text-dim)" }}
        >
          Professoras responsáveis
        </span>
        {professores.loading ? (
          <p style={{ fontSize: 13, color: "var(--text-dim)" }}>Carregando…</p>
        ) : (
          <div
            className={`${styles.checkList} ${errors.professorIds ? styles.checkListError : ""}`}
          >
            {(professores.data ?? []).map((p) => (
              <label key={p._id} className={styles.checkItem}>
                <input
                  type="checkbox"
                  className={styles.checkItemInput}
                  checked={selectedProfessorIds.includes(p._id)}
                  onChange={() => toggleProfessor(p._id)}
                />
                {p.nome}
              </label>
            ))}
          </div>
        )}
        {errors.professorIds && (
          <span style={{ fontSize: 12, color: "var(--color-danger)" }}>
            {errors.professorIds.message}
          </span>
        )}
      </div>
      {noProfessores && (
        <p style={{ fontSize: 12.5, color: "var(--text-dim)", marginTop: -6 }}>
          Cadastre um professor antes de criar a turma.
        </p>
      )}
      <FormAcoes
        rotulo={editing ? "Salvar" : "Criar"}
        enviando={isSubmitting}
        disabled={noProfessores}
        onCancel={onCancel}
      />
    </form>
  );
}
