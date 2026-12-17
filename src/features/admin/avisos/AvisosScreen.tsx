"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Megaphone } from "lucide-react";
import {
  Badge,
  ConfirmarAcao,
  Input,
  MensagemErro,
  Modal,
  Select,
  Textarea,
} from "@/components";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import { avisoSchema, type AvisoFormData } from "@/schemas/aviso";
import { getApiErrorMessage } from "@/services/apiError";
import { AvisosService } from "@/services/avisos";
import { TurmasService } from "@/services/turmas";
import type { Aviso } from "@/types/aviso";
import type { Turma } from "@/types/turma";
import { AcoesDaLinha } from "../AcoesDaLinha";
import { FormAcoes } from "../FormAcoes";
import { AcoesDaPagina, BotaoAdicionar, Listagem } from "../ListState";
import { useCrud } from "../useCrud";
import styles from "../admin.module.css";

export function AvisosScreen() {
  usePageTitle(
    "Avisos",
    "Mural de recados para os responsáveis — geral ou por turma.",
  );

  const avisos = useFetch(() => AvisosService.list());
  const turmas = useFetch(() => TurmasService.list()).data ?? [];
  const crud = useCrud<Aviso>();

  const destino = (turmaId?: string) =>
    turmaId
      ? (turmas.find((t) => t._id === turmaId)?.nome ?? "Turma removida")
      : "Todas as turmas";

  return (
    <div className={styles.page}>
      <AcoesDaPagina>
        <BotaoAdicionar onClick={crud.adicionar} />
      </AcoesDaPagina>

      <Listagem
        consulta={avisos}
        itens={avisos.data ?? []}
        colunas={["Título", "Turma", "Publicado"]}
        vazia={{
          icon: <Megaphone size={24} />,
          title: "Nenhum aviso publicado",
          text: "Publique recados ou eventos para os responsáveis.",
          onAdicionar: crud.adicionar,
        }}
        linha={(a) => (
          <tr key={a.id}>
            <td>
              <div className={styles.cellName}>{a.titulo}</div>
              <div className={styles.cellSub}>{a.corpo}</div>
            </td>
            <td>
              <Badge tone={a.turmaId ? "info" : "neutral"}>
                {destino(a.turmaId)}
              </Badge>
            </td>
            <td>{a.dataLabel}</td>
            <td>
              <AcoesDaLinha
                nome={a.titulo}
                onEditar={() => crud.editar(a)}
                onRemover={() => crud.pedirRemocao(a)}
              />
            </td>
          </tr>
        )}
      />

      <Modal
        open={crud.formAberto}
        onClose={crud.fecharForm}
        title={crud.editando ? "Editar aviso" : "Novo aviso"}
      >
        <AvisoForm
          editing={crud.editando}
          turmas={turmas}
          onCancel={crud.fecharForm}
          onSaved={() => {
            crud.fecharForm();
            avisos.reload();
          }}
        />
      </Modal>

      <ConfirmarAcao
        open={!!crud.removendo}
        onClose={crud.fecharRemocao}
        onConfirm={async () => {
          if (!crud.removendo) return;
          await AvisosService.remove(crud.removendo.id);
          avisos.reload();
        }}
      >
        Remover <b>{crud.removendo?.titulo}</b>? Deixa de aparecer para os
        responsáveis.
      </ConfirmarAcao>
    </div>
  );
}

function AvisoForm({
  editing,
  turmas,
  onCancel,
  onSaved,
}: {
  editing: Aviso | null;
  turmas: Turma[];
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AvisoFormData>({
    resolver: yupResolver(avisoSchema),
    defaultValues: {
      titulo: editing?.titulo ?? "",
      corpo: editing?.corpo ?? "",
      turmaId: editing?.turmaId ?? "",
    },
  });

  async function onSubmit(values: AvisoFormData) {
    setSubmitError(null);
    try {
      await (editing
        ? AvisosService.update(editing.id, values)
        : AvisosService.create(values));
      onSaved();
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <MensagemErro mensagem={submitError} />
      <Input
        label="Título"
        placeholder="Ex.: Reunião de pais"
        error={errors.titulo?.message}
        {...register("titulo")}
      />
      <Textarea
        label="Texto"
        placeholder="Detalhes do aviso"
        error={errors.corpo?.message}
        {...register("corpo")}
      />
      <Select
        label="Turma (opcional)"
        placeholder="Todas as turmas"
        options={turmas.map((t) => ({ value: t._id, label: t.nome }))}
        error={errors.turmaId?.message}
        {...register("turmaId")}
      />
      <FormAcoes
        rotulo={editing ? "Salvar" : "Publicar"}
        enviando={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}
