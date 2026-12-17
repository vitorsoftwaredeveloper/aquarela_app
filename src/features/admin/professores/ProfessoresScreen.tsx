"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { GraduationCap } from "lucide-react";
import {
  CampoMascarado,
  ConfirmarAcao,
  EmailStatus,
  FotoField,
  Input,
  MensagemErro,
  Modal,
} from "@/components";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import {
  emailBloqueado,
  useVerificacaoEmail,
} from "@/hooks/useVerificacaoEmail";
import {
  editProfessorSchema,
  professorSchema,
  type EditProfessorFormData,
  type ProfessorFormData,
} from "@/schemas/professor";
import { getApiErrorMessage, getEmailConflito } from "@/services/apiError";
import { ProfessoresService } from "@/services/professores";
import type { Professor, ProfessorCriado } from "@/types/professor";
import type { FotoUpload } from "@/utils/imagem";
import { maskPhone, onlyDigits } from "@/utils/mascaras";
import { AcoesDaLinha } from "../AcoesDaLinha";
import { CredenciaisModal, type Credencial } from "../CredenciaisModal";
import { FormAcoes } from "../FormAcoes";
import { AcoesDaPagina, BotaoAdicionar, Listagem } from "../ListState";
import { useCrud } from "../useCrud";
import styles from "../admin.module.css";

export function ProfessoresScreen() {
  usePageTitle(
    "Professores",
    "Cadastro das educadoras e vínculo com as turmas.",
  );

  const professores = useFetch(() => ProfessoresService.list());
  const crud = useCrud<Professor>();
  const [credenciais, setCredenciais] = useState<Credencial[]>([]);

  return (
    <div className={styles.page}>
      <AcoesDaPagina>
        <BotaoAdicionar onClick={crud.adicionar} />
      </AcoesDaPagina>

      <Listagem
        consulta={professores}
        itens={professores.data ?? []}
        colunas={["Nome", "Telefone", "Turmas"]}
        vazia={{
          icon: <GraduationCap size={24} />,
          title: "Nenhum professor cadastrado",
          text: "Cadastre educadoras para vinculá-las às turmas.",
          onAdicionar: crud.adicionar,
        }}
        linha={(p) => (
          <tr key={p._id}>
            <td>
              <div className={styles.cellName}>{p.nome}</div>
              <div className={styles.cellSub}>{p.email}</div>
            </td>
            <td>{p.telefone ?? "—"}</td>
            <td>{p.turmas?.map((t) => t.nome).join(", ") || "—"}</td>
            <td>
              <AcoesDaLinha
                nome={p.nome}
                onEditar={() => crud.editar(p)}
                onRemover={() => crud.pedirRemocao(p)}
              />
            </td>
          </tr>
        )}
      />

      <Modal
        open={crud.formAberto}
        onClose={crud.fecharForm}
        title={crud.editando ? "Editar professor" : "Novo professor"}
      >
        <ProfessorForm
          editing={crud.editando}
          onCancel={crud.fecharForm}
          onSaved={(criado) => {
            crud.fecharForm();
            professores.reload();
            if (criado) {
              setCredenciais([{ ...criado, senha: criado.senhaTemporaria }]);
            }
          }}
        />
      </Modal>

      <ConfirmarAcao
        open={!!crud.removendo}
        onClose={crud.fecharRemocao}
        onConfirm={async () => {
          if (!crud.removendo) return;
          await ProfessoresService.remove(crud.removendo._id);
          professores.reload();
        }}
      >
        Remover <b>{crud.removendo?.nome}</b> em definitivo? Se houver turma
        vinculada, troque a professora da turma antes — o backend bloqueia a
        remoção.
      </ConfirmarAcao>

      <CredenciaisModal
        title="Professor criado — senha temporária"
        credenciais={credenciais}
        onClose={() => setCredenciais([])}
      >
        O usuário de acesso foi criado junto. Repasse estes dados para{" "}
        <b>{credenciais[0]?.nome}</b>. No primeiro login o sistema pede a troca
        por uma senha própria.
      </CredenciaisModal>
    </div>
  );
}

function ProfessorForm(props: {
  editing: Professor | null;
  onCancel: () => void;
  onSaved: (criado?: ProfessorCriado) => void;
}) {
  return props.editing ? (
    <EditProfessorForm {...props} editing={props.editing} />
  ) : (
    <CreateProfessorForm {...props} />
  );
}

function CreateProfessorForm({
  onCancel,
  onSaved,
}: {
  onCancel: () => void;
  onSaved: (criado?: ProfessorCriado) => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [foto, setFoto] = useState<FotoUpload | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const verificacaoEmail = useVerificacaoEmail("professor");
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfessorFormData>({
    resolver: yupResolver(professorSchema),
    defaultValues: {
      nome: "",
      cpf: "",
      telefone: "",
      email: "",
      formacao: "",
    },
  });

  const nomeAtual = useWatch({ control, name: "nome" });
  const emailAtual = useWatch({ control, name: "email" });
  const emailRegister = register("email");
  const emailIndisponivel = emailBloqueado(
    verificacaoEmail.estadoDe(emailAtual),
  );

  async function onSubmit(values: ProfessorFormData) {
    setSubmitError(null);
    const [estadoEmail] = await verificacaoEmail.verificarTodos([values.email]);
    if (emailBloqueado(estadoEmail)) return;
    try {
      const criado = await ProfessoresService.create({
        nome: values.nome,
        cpf: onlyDigits(values.cpf),
        telefone: onlyDigits(values.telefone),
        email: values.email,
        formacao: values.formacao,
        ...(foto ? { foto } : {}),
      });
      onSaved(criado);
    } catch (err) {
      const conflito = getEmailConflito(err);
      if (conflito) {
        setError("email", { message: conflito.message });
        return;
      }
      setSubmitError(getApiErrorMessage(err));
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <MensagemErro mensagem={submitError} />
      <FotoField
        nome={nomeAtual || "Professor"}
        previewUrl={fotoPreview}
        label="Foto de perfil (opcional)"
        hint="A imagem é reduzida no navegador antes do envio."
        onSelect={(f, p) => {
          setFoto(f);
          setFotoPreview(p);
        }}
      />
      <Input
        label="Nome"
        placeholder="Nome completo"
        error={errors.nome?.message}
        {...register("nome")}
      />
      <CampoMascarado control={control} name="cpf" mascara="cpf" />
      <div>
        <Input
          label="E-mail"
          type="email"
          placeholder="voce@email.com"
          error={errors.email?.message}
          {...emailRegister}
          onBlur={(e) => {
            void emailRegister.onBlur(e);
            void verificacaoEmail.verificar(e.target.value);
          }}
        />
        <EmailStatus email={emailAtual} verificacao={verificacaoEmail} />
      </div>
      <CampoMascarado control={control} name="telefone" mascara="telefone" />
      <Input
        label="Formação (opcional)"
        placeholder="Ex.: Pedagogia"
        error={errors.formacao?.message}
        {...register("formacao")}
      />
      <FormAcoes
        onCancel={onCancel}
        enviando={isSubmitting}
        rotulo="Criar"
        disabled={emailIndisponivel}
      />
    </form>
  );
}

function EditProfessorForm({
  editing,
  onCancel,
  onSaved,
}: {
  editing: Professor;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [foto, setFoto] = useState<FotoUpload | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoAtual, setFotoAtual] = useState(editing.fotoUrl);
  const [removendoFoto, setRemovendoFoto] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditProfessorFormData>({
    resolver: yupResolver(editProfessorSchema),
    defaultValues: {
      nome: editing.nome,
      email: editing.email,
      telefone: maskPhone(editing.telefone ?? ""),
      formacao: editing.formacao ?? "",
    },
  });

  const nomeAtual = useWatch({ control, name: "nome" });

  async function onSubmit(values: EditProfessorFormData) {
    setSubmitError(null);
    try {
      await ProfessoresService.update(editing._id, {
        ...values,
        telefone: onlyDigits(values.telefone),
        ...(foto ? { foto } : {}),
      });
      onSaved();
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    }
  }

  async function removerFoto() {
    setRemovendoFoto(true);
    setSubmitError(null);
    try {
      await ProfessoresService.removerFoto(editing._id);
      setFoto(null);
      setFotoPreview(null);
      setFotoAtual(null);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    } finally {
      setRemovendoFoto(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <MensagemErro mensagem={submitError} />
      <FotoField
        nome={nomeAtual || editing.nome}
        fotoUrl={fotoAtual}
        previewUrl={fotoPreview}
        label="Foto de perfil"
        hint="A imagem é reduzida no navegador antes do envio."
        removendo={removendoFoto}
        onSelect={(f, p) => {
          setFoto(f);
          setFotoPreview(p);
        }}
        onRemove={fotoAtual ? removerFoto : undefined}
      />
      <Input
        label="Nome"
        placeholder="Nome completo"
        error={errors.nome?.message}
        {...register("nome")}
      />
      <Input
        label="E-mail"
        type="email"
        placeholder="voce@email.com"
        readOnly
        error={errors.email?.message}
        {...register("email")}
      />
      <CampoMascarado control={control} name="telefone" mascara="telefone" />
      <Input
        label="Formação (opcional)"
        placeholder="Ex.: Pedagogia"
        error={errors.formacao?.message}
        {...register("formacao")}
      />
      <FormAcoes onCancel={onCancel} enviando={isSubmitting} rotulo="Salvar" />
    </form>
  );
}
