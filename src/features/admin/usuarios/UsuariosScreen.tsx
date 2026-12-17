"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { KeyRound, UserCog } from "lucide-react";
import {
  Badge,
  CampoMascarado,
  ConfirmarAcao,
  EmailStatus,
  Input,
  MensagemErro,
  Modal,
  Select,
} from "@/components";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { useFetch } from "@/hooks/useFetch";
import {
  emailBloqueado,
  useVerificacaoEmail,
} from "@/hooks/useVerificacaoEmail";
import {
  redefinirSenhaSchema,
  usuarioSchema,
  type RedefinirSenhaFormData,
  type UsuarioFormData,
} from "@/schemas/usuario";
import { getApiErrorMessage, getEmailConflito } from "@/services/apiError";
import { UsuariosService } from "@/services/usuarios";
import { ROLE_LABEL, ROLES, type Role } from "@/types/user";
import type { Usuario, UsuarioCriado } from "@/types/usuario";
import { maskPhone, onlyDigits } from "@/utils/mascaras";
import { AcoesDaLinha, BotaoDaLinha } from "../AcoesDaLinha";
import { CredenciaisModal, type Credencial } from "../CredenciaisModal";
import { FormAcoes } from "../FormAcoes";
import { AcoesDaPagina, BotaoAdicionar, Listagem } from "../ListState";
import { useCrud } from "../useCrud";
import styles from "../admin.module.css";

const ROLE_TONE: Record<Role, "info" | "success" | "neutral"> = {
  admin: "info",
  coordenacao: "info",
  professor: "success",
  responsavel: "neutral",
};

const PAPEIS = ROLES.map((papel) => ({
  value: papel,
  label: ROLE_LABEL[papel],
}));

export function UsuariosScreen() {
  usePageTitle("Usuários", "Gerencie quem acessa o sistema e seus papéis.");

  const usuarios = useFetch(() => UsuariosService.list());
  const crud = useCrud<Usuario>();
  const [criados, setCriados] = useState<Credencial[]>([]);
  const [redefinindo, setRedefinindo] = useState<Usuario | null>(null);
  const [redefinidas, setRedefinidas] = useState<Credencial[]>([]);

  return (
    <div className={styles.page}>
      <AcoesDaPagina>
        <BotaoAdicionar onClick={crud.adicionar} />
      </AcoesDaPagina>

      <Listagem
        consulta={usuarios}
        itens={usuarios.data ?? []}
        colunas={["Nome", "Papel", "Telefone"]}
        vazia={{
          icon: <UserCog size={24} />,
          title: "Nenhum usuário ainda",
          text: "Cadastre o primeiro acesso — admin, professor ou responsável.",
          onAdicionar: crud.adicionar,
        }}
        linha={(u) => (
          <tr key={u._id}>
            <td>
              <div className={styles.cellName}>{u.nome}</div>
              <div className={styles.cellSub}>{u.email}</div>
            </td>
            <td>
              <Badge tone={ROLE_TONE[u.papel]}>{ROLE_LABEL[u.papel]}</Badge>
            </td>
            <td>{u.telefone ?? "—"}</td>
            <td>
              <AcoesDaLinha
                nome={u.nome}
                onEditar={() => crud.editar(u)}
                onRemover={() => crud.pedirRemocao(u)}
              >
                <BotaoDaLinha
                  dica="Redefinir senha"
                  descricao={`Redefinir senha de ${u.nome}`}
                  onClick={() => setRedefinindo(u)}
                >
                  <KeyRound size={16} />
                </BotaoDaLinha>
              </AcoesDaLinha>
            </td>
          </tr>
        )}
      />

      <Modal
        open={crud.formAberto}
        onClose={crud.fecharForm}
        title={crud.editando ? "Editar usuário" : "Novo usuário"}
      >
        <UsuarioForm
          editing={crud.editando}
          onCancel={crud.fecharForm}
          onSaved={(criado) => {
            crud.fecharForm();
            usuarios.reload();
            if (criado) {
              setCriados([{ ...criado, senha: criado.senhaTemporaria }]);
            }
          }}
        />
      </Modal>

      <ConfirmarAcao
        open={!!crud.removendo}
        onClose={crud.fecharRemocao}
        onConfirm={async () => {
          if (!crud.removendo) return;
          await UsuariosService.remove(crud.removendo._id);
          usuarios.reload();
        }}
      >
        Remover <b>{crud.removendo?.nome}</b>? Isto apaga o usuário e o acesso
        no Cognito — não dá para desfazer.
      </ConfirmarAcao>

      <Modal
        open={!!redefinindo}
        onClose={() => setRedefinindo(null)}
        title={`Redefinir senha — ${redefinindo?.nome ?? ""}`}
      >
        {redefinindo && (
          <RedefinirSenhaForm
            usuario={redefinindo}
            onCancel={() => setRedefinindo(null)}
            onSaved={(senha) => {
              setRedefinindo(null);
              setRedefinidas([{ ...redefinindo, senha }]);
            }}
          />
        )}
      </Modal>

      <CredenciaisModal
        title="Usuário criado — senha temporária"
        credenciais={criados}
        onClose={() => setCriados([])}
      >
        Repasse estes dados para <b>{criados[0]?.nome}</b>. No primeiro login o
        sistema pede a troca por uma senha própria.
      </CredenciaisModal>

      <CredenciaisModal
        title="Senha redefinida"
        credenciais={redefinidas}
        rotuloDaSenha="Nova senha"
        trocaNoLogin="próximo"
        aviso="Esta senha aparece só agora e não fica salva."
        onClose={() => setRedefinidas([])}
      >
        Repasse estes dados para <b>{redefinidas[0]?.nome}</b>. No próximo login
        o sistema pede a troca por uma senha própria.
      </CredenciaisModal>
    </div>
  );
}

function RedefinirSenhaForm({
  usuario,
  onCancel,
  onSaved,
}: {
  usuario: Usuario;
  onCancel: () => void;
  onSaved: (novaSenha: string) => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RedefinirSenhaFormData>({
    resolver: yupResolver(redefinirSenhaSchema),
    defaultValues: { novaSenha: "", confirmarSenha: "" },
  });

  async function onSubmit(values: RedefinirSenhaFormData) {
    setSubmitError(null);
    try {
      await UsuariosService.redefinirSenha(usuario._id, values.novaSenha);
      onSaved(values.novaSenha);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <p className={styles.formHint}>
        Defina uma nova senha e repasse a <b>{usuario.nome}</b>. No próximo
        login o sistema pede a troca por uma senha própria.
      </p>
      <MensagemErro mensagem={submitError} />
      <Input
        label="Nova senha"
        type="password"
        placeholder="Mínimo de 8 caracteres"
        error={errors.novaSenha?.message}
        {...register("novaSenha")}
      />
      <Input
        label="Confirmar senha"
        type="password"
        placeholder="Repita a nova senha"
        error={errors.confirmarSenha?.message}
        {...register("confirmarSenha")}
      />
      <FormAcoes
        rotulo="Redefinir"
        enviando={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}

function UsuarioForm({
  editing,
  onCancel,
  onSaved,
}: {
  editing: Usuario | null;
  onCancel: () => void;
  onSaved: (criado?: UsuarioCriado) => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const verificacaoEmail = useVerificacaoEmail("usuario");
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UsuarioFormData>({
    resolver: yupResolver(usuarioSchema),
    defaultValues: editing
      ? {
          nome: editing.nome,
          email: editing.email,
          telefone: maskPhone(editing.telefone ?? ""),
          papel: editing.papel,
        }
      : { nome: "", email: "", telefone: "", papel: undefined },
  });

  const emailAtual = useWatch({ control, name: "email" });
  const emailRegister = register("email");
  const emailIndisponivel =
    !editing && emailBloqueado(verificacaoEmail.estadoDe(emailAtual));

  async function onSubmit(values: UsuarioFormData) {
    setSubmitError(null);
    if (!editing) {
      const [estadoEmail] = await verificacaoEmail.verificarTodos([
        values.email,
      ]);
      if (emailBloqueado(estadoEmail)) return;
    }
    try {
      if (editing) {
        await UsuariosService.update(editing._id, {
          nome: values.nome,
          telefone: values.telefone ? onlyDigits(values.telefone) : undefined,
          papel: values.papel,
        });
        onSaved();
      } else {
        const criado = await UsuariosService.create({
          nome: values.nome,
          email: values.email,
          telefone: values.telefone ? onlyDigits(values.telefone) : undefined,
          papel: values.papel,
        });
        onSaved(criado);
      }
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
      <Input
        label="Nome"
        placeholder="Nome completo"
        error={errors.nome?.message}
        {...register("nome")}
      />
      <div>
        <Input
          label="E-mail"
          type="email"
          placeholder="voce@email.com"
          readOnly={!!editing}
          error={errors.email?.message}
          {...emailRegister}
          onBlur={(e) => {
            void emailRegister.onBlur(e);
            if (!editing) void verificacaoEmail.verificar(e.target.value);
          }}
        />
        {!editing && (
          <EmailStatus email={emailAtual} verificacao={verificacaoEmail} />
        )}
      </div>
      <CampoMascarado
        control={control}
        name="telefone"
        mascara="telefone"
        label="Telefone (opcional)"
      />
      <Select
        label="Papel"
        placeholder="Selecione o papel"
        options={PAPEIS}
        error={errors.papel?.message}
        {...register("papel")}
      />
      <FormAcoes
        rotulo={editing ? "Salvar" : "Criar"}
        enviando={isSubmitting}
        disabled={emailIndisponivel}
        onCancel={onCancel}
      />
    </form>
  );
}
