"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertCircle, ArrowLeft, ArrowRight, Printer } from "lucide-react";
import {
  Button,
  CampoMascarado,
  DateBRInput,
  FotoField,
  Input,
  Select,
  Skeleton,
  Stepper,
} from "@/components";
import { usePageTitle } from "@/contexts/PageTitleContext";
import { CamposDeSaude } from "@/features/cadastroCrianca/CamposDeSaude";
import {
  cadastroParaFormulario,
  formularioParaCadastro,
  novoResponsavel,
} from "@/features/cadastroCrianca/formulario";
import campos from "@/features/cadastroCrianca/cadastroCrianca.module.css";
import { useAcao } from "@/hooks/useAcao";
import { useFetch } from "@/hooks/useFetch";
import { normalizarEmail } from "@/hooks/useVerificacaoEmail";
import {
  criancaSchema,
  STEP_FIELDS,
  STEP_LABELS,
  type CriancaFormData,
} from "@/schemas/crianca";
import { getApiErrorMessage, getEmailConflito } from "@/services/apiError";
import { ConfigPrecosService } from "@/services/configPrecosService";
import { CriancasService } from "@/services/criancas";
import { TurmasService } from "@/services/turmas";
import {
  idadeEmAnos,
  textoIdade,
  type AcessoResponsavel,
  type CriancaCadastro,
} from "@/types/criancaCadastro";
import { dataBrParaIso } from "@/utils/data";
import type { FotoUpload } from "@/utils/imagem";
import { maskCPF, onlyDigits } from "@/utils/mascaras";
import { CredenciaisModal } from "../CredenciaisModal";
import { AcoesDaPagina, ErrorState } from "../ListState";
import { Etapa } from "./Etapa";
import { EtapaFinanceiro } from "./EtapaFinanceiro";
import { EtapaResponsaveis } from "./EtapaResponsaveis";
import { useEmailsDosResponsaveis } from "./useEmailsDosResponsaveis";
import { usePlanoDaMensalidade } from "./usePlanoDaMensalidade";
import styles from "./criancas.module.css";

const LISTA = "/admin/criancas";
const DIA_DE_VENCIMENTO = 5;
const ETAPA_RESPONSAVEIS = 1;
const ULTIMA_ETAPA = STEP_LABELS.length - 1;

const valoresDoFormulario = (c: Partial<CriancaCadastro>) => ({
  ...cadastroParaFormulario(c, novoResponsavel(true)),
  cpf: maskCPF(c.cpf ?? ""),
  turmaId: c.turmaId ?? "",
  financeiro: {
    planoId: c.financeiro?.planoId,
    valorMensalidade: c.financeiro?.valorMensalidade,
    diaVencimento: c.financeiro?.diaVencimento ?? DIA_DE_VENCIMENTO,
  },
});

export function CriancaStepper({ criancaId }: { criancaId?: string }) {
  const router = useRouter();
  const editing = !!criancaId;

  usePageTitle(
    editing ? "Editar criança" : "Nova criança",
    "Preencha as etapas — os dados de saúde ficam em destaque para a equipe.",
  );

  const [step, setStep] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [acessos, setAcessos] = useState<AcessoResponsavel[]>([]);
  const [foto, setFoto] = useState<FotoUpload | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const remocaoDaFoto = useAcao();
  const [fotoRemovida, setFotoRemovida] = useState(false);
  const [consentimento, setConsentimento] = useState(false);
  const [faltaConsentimento, setFaltaConsentimento] = useState(false);
  const [consentimentoImagem, setConsentimentoImagem] = useState(false);

  const turmas = useFetch(() => TurmasService.list());
  const planos = useFetch(() => ConfigPrecosService.listPlanos());
  const existente = useFetch(
    () =>
      criancaId
        ? CriancasService.getCadastro(criancaId)
        : Promise.resolve(null),
    [criancaId],
  );
  const salva = existente.data;

  const form = useForm<CriancaFormData>({
    resolver: yupResolver(criancaSchema),
    defaultValues: valoresDoFormulario({}),
  });
  const {
    register,
    control,
    handleSubmit,
    trigger,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  useEffect(() => {
    if (!salva) return;
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setConsentimentoImagem(!!salva.consentimentoImagem?.aceito);
    reset(valoresDoFormulario(salva));
  }, [salva, reset]);

  const mensalidade = usePlanoDaMensalidade(
    planos.data ?? [],
    salva?.financeiro,
    setValue,
  );
  const emails = useEmailsDosResponsaveis(
    form,
    (salva?.responsaveis ?? [])
      .filter((r) => r.usuarioId)
      .map((r) => normalizarEmail(r.email)),
  );

  const [nome, nascimento, turmaId] = useWatch({
    control,
    name: ["nome", "dataNascimento", "turmaId"],
  });
  const idade = idadeEmAnos(dataBrParaIso(nascimento ?? ""));

  async function avancar() {
    if (!(await trigger(STEP_FIELDS[step]))) return;
    if (step === ETAPA_RESPONSAVEIS && !(await emails.validar())) return;
    setStep((s) => s + 1);
  }

  async function salvar(values: CriancaFormData): Promise<AcessoResponsavel[]> {
    const { cpf, turmaId: turma, ...cadastro } = formularioParaCadastro(values);
    const editaveis = {
      ...cadastro,
      consentimentoImagem,
      ...(foto && { foto }),
    };

    if (!criancaId) {
      const criada = await CriancasService.create({
        ...editaveis,
        cpf: onlyDigits(cpf),
        turmaId: turma,
        consentimentoLgpd: consentimento,
      });
      return criada.acessosResponsaveis;
    }

    const editada = await CriancasService.update(criancaId, editaveis);
    if (turma !== salva?.turmaId) {
      await CriancasService.moverTurma(criancaId, turma);
    }
    return editada.acessosResponsaveis;
  }

  async function onSubmit(values: CriancaFormData) {
    setSubmitError(null);
    remocaoDaFoto.limparErro();
    if (!editing && !consentimento) {
      setFaltaConsentimento(true);
      return;
    }
    if (!(await emails.validar())) {
      setStep(ETAPA_RESPONSAVEIS);
      return;
    }
    try {
      const novosAcessos = await salvar(values);
      if (novosAcessos.length > 0) setAcessos(novosAcessos);
      else router.push(LISTA);
    } catch (err) {
      const conflito = getEmailConflito(err);
      if (conflito) {
        setStep(ETAPA_RESPONSAVEIS);
        if (emails.marcarConflito(conflito)) return;
      }
      setSubmitError(conflito?.message ?? getApiErrorMessage(err));
    }
  }

  function removerFoto(id: string) {
    setSubmitError(null);
    void remocaoDaFoto.executar(async () => {
      await CriancasService.removerFoto(id);
      setFoto(null);
      setFotoPreview(null);
      setFotoRemovida(true);
    });
  }

  const erro = submitError ?? remocaoDaFoto.erro;

  return (
    <div className={styles.wizard}>
      {editing && (
        <AcoesDaPagina>
          <Button
            variant="secondary"
            onClick={() => router.push(`${LISTA}/${criancaId}/ficha`)}
          >
            <Printer size={16} />
            Imprimir ficha
          </Button>
        </AcoesDaPagina>
      )}

      {existente.loading && editing ? (
        <FormularioCarregando />
      ) : existente.error ? (
        <div className={styles.stepCard}>
          <ErrorState message={existente.error} onRetry={existente.reload} />
        </div>
      ) : (
        <FormProvider {...form}>
          <div className={styles.stepperWrap}>
            <Stepper steps={STEP_LABELS} current={step} onStepClick={setStep} />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className={styles.stepCard}>
              {erro && (
                <div className={styles.alert} role="alert">
                  <AlertCircle size={18} />
                  <span>{erro}</span>
                </div>
              )}

              {step === 0 && (
                <Etapa
                  titulo="Identificação"
                  dica="Dados básicos da criança e a turma em que ela será matriculada."
                >
                  <FotoField
                    nome={nome || "Criança"}
                    fotoUrl={fotoRemovida ? undefined : salva?.fotoUrl}
                    previewUrl={fotoPreview}
                    bg="var(--color-primary-soft)"
                    hint="Opcional. A imagem é reduzida no navegador antes do envio."
                    removendo={remocaoDaFoto.ocupado}
                    onSelect={(f, p) => {
                      setFoto(f);
                      setFotoPreview(p);
                    }}
                    onRemove={
                      criancaId ? () => removerFoto(criancaId) : undefined
                    }
                  />
                  <Input
                    label="Nome completo"
                    placeholder="Ex.: Lorena Souza"
                    error={errors.nome?.message}
                    {...register("nome")}
                  />
                  <div className={campos.linha}>
                    <DateBRInput
                      label={`Data de nascimento${idade !== null ? ` (${textoIdade(idade)})` : ""}`}
                      error={errors.dataNascimento?.message}
                      {...register("dataNascimento")}
                    />
                    <CampoMascarado
                      control={control}
                      name="cpf"
                      mascara="cpf"
                    />
                  </div>
                  <Select
                    label="Turma"
                    placeholder={
                      turmas.loading ? "Carregando…" : "Selecione a turma"
                    }
                    options={(turmas.data ?? []).map((t) => ({
                      value: t._id,
                      label: t.nome,
                    }))}
                    disabled={turmas.loading}
                    error={errors.turmaId?.message}
                    {...register("turmaId")}
                  />
                </Etapa>
              )}

              {step === ETAPA_RESPONSAVEIS && (
                <EtapaResponsaveis emails={emails} />
              )}

              {step === 2 && (
                <Etapa
                  titulo="Saúde"
                  dica="Alergias e medicações aparecem em destaque na agenda diária e na lista da turma."
                >
                  <CamposDeSaude />
                </Etapa>
              )}

              {step === ULTIMA_ETAPA && (
                <EtapaFinanceiro
                  planos={planos.data ?? []}
                  carregandoPlanos={planos.loading}
                  mensalidade={mensalidade}
                  turmaNome={turmas.data?.find((t) => t._id === turmaId)?.nome}
                >
                  {!editing && (
                    <div className={styles.consentBox}>
                      <label className={campos.check}>
                        <input
                          type="checkbox"
                          checked={consentimento}
                          onChange={(e) => {
                            setConsentimento(e.target.checked);
                            setFaltaConsentimento(false);
                          }}
                        />
                        Os responsáveis autorizam o tratamento dos dados desta
                        criança (inclusive dados de saúde) pela Aquarela Kids,
                        conforme a LGPD.
                      </label>
                      {faltaConsentimento && (
                        <span className={styles.consentError} role="alert">
                          Confirme o consentimento para cadastrar a criança.
                        </span>
                      )}
                    </div>
                  )}
                  <div className={styles.consentBox}>
                    <label className={campos.check}>
                      <input
                        type="checkbox"
                        checked={consentimentoImagem}
                        onChange={(e) =>
                          setConsentimentoImagem(e.target.checked)
                        }
                      />
                      Os responsáveis autorizam a divulgação de imagens desta
                      criança no mural de fotos, para outros responsáveis da
                      turma. Separado do consentimento acima e revogável a
                      qualquer momento.
                    </label>
                  </div>
                </EtapaFinanceiro>
              )}

              <div className={styles.nav}>
                {step > 0 && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setStep((s) => s - 1)}
                  >
                    <ArrowLeft size={16} /> Voltar
                  </Button>
                )}
                <div className={styles.navRight}>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => router.push(LISTA)}
                  >
                    Cancelar
                  </Button>
                  {step < ULTIMA_ETAPA ? (
                    <Button
                      key="nav-continuar"
                      type="button"
                      onClick={avancar}
                      disabled={
                        step === ETAPA_RESPONSAVEIS && emails.algumBloqueado
                      }
                    >
                      Continuar <ArrowRight size={16} />
                    </Button>
                  ) : (
                    <Button
                      key="nav-salvar"
                      type="submit"
                      disabled={isSubmitting || emails.algumBloqueado}
                    >
                      {isSubmitting
                        ? "Salvando…"
                        : editing
                          ? "Salvar"
                          : "Cadastrar"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </form>
        </FormProvider>
      )}

      <CredenciaisModal
        title="Acesso dos responsáveis criado"
        credenciais={acessos.map((a) => ({ ...a, senha: a.senhaTemporaria }))}
        aviso='As senhas aparecem só agora e não ficam salvas. Se perder, use "Esqueci minha senha" após o primeiro acesso.'
        onClose={() => router.push(LISTA)}
      >
        Foi criado um acesso ao app para{" "}
        {acessos.length === 1 ? "o responsável" : "os responsáveis"} abaixo.
        Repasse a senha — no primeiro login o sistema pede a troca.
      </CredenciaisModal>
    </div>
  );
}

function FormularioCarregando() {
  return (
    <div className={styles.stepCard}>
      <Skeleton width={140} height={18} style={{ marginBottom: 18 }} />
      <div className={campos.campos}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <Skeleton width="30%" height={11} style={{ marginBottom: 8 }} />
            <Skeleton width="100%" height={44} radius="var(--radius-md)" />
          </div>
        ))}
      </div>
    </div>
  );
}
