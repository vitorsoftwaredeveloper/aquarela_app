"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FormProvider,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import {
  Button,
  CabecalhoInterno,
  DateBRInput,
  EstadoDaTela,
  FotoField,
  Input,
  Skeleton,
} from "@/components";
import { useTelaInterna } from "@/contexts/PageTitleContext";
import { useResponsavel } from "@/contexts/ResponsavelContext";
import { Bloco } from "@/features/cadastroCrianca/Bloco";
import { CamposDeSaude } from "@/features/cadastroCrianca/CamposDeSaude";
import { CamposDoResponsavel } from "@/features/cadastroCrianca/CamposDoResponsavel";
import {
  cadastroParaFormulario,
  formularioParaCadastro,
  novoResponsavel,
} from "@/features/cadastroCrianca/formulario";
import campos from "@/features/cadastroCrianca/cadastroCrianca.module.css";
import { useFetch } from "@/hooks/useFetch";
import {
  criancaResponsavelSchema,
  type CriancaResponsavelFormData,
} from "@/schemas/crianca";
import { getApiErrorMessage } from "@/services/apiError";
import { CriancasService } from "@/services/criancas";
import { idadeEmAnos, textoIdade } from "@/types/criancaCadastro";
import { dataBrParaIso } from "@/utils/data";
import type { FotoUpload } from "@/utils/imagem";
import shell from "./responsavel.module.css";
import styles from "./editarCrianca.module.css";

const SEM_AUTORIZACAO_DE_RETIRADA = novoResponsavel(false);

export function EditarCriancaScreen({ criancaId }: { criancaId: string }) {
  useTelaInterna();
  const router = useRouter();
  const { reload: recarregarFilhos } = useResponsavel();
  const crianca = useFetch(
    () => CriancasService.getCadastro(criancaId),
    [criancaId],
  );

  const [foto, setFoto] = useState<FotoUpload | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);
  const [consentimentoImagem, setConsentimentoImagem] = useState(false);

  const form = useForm<CriancaResponsavelFormData>({
    resolver: yupResolver(criancaResponsavelSchema),
    defaultValues: cadastroParaFormulario({}, SEM_AUTORIZACAO_DE_RETIRADA),
  });
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;

  useEffect(() => {
    if (!crianca.data) return;
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setConsentimentoImagem(!!crianca.data.consentimentoImagem?.aceito);
    reset(cadastroParaFormulario(crianca.data, SEM_AUTORIZACAO_DE_RETIRADA));
  }, [crianca.data, reset]);

  const responsaveis = useFieldArray({ control, name: "responsaveis" });
  const nomeAtual = useWatch({ control, name: "nome" });
  const nascimento = useWatch({ control, name: "dataNascimento" });
  const idade = idadeEmAnos(dataBrParaIso(nascimento ?? ""));

  async function onSubmit(values: CriancaResponsavelFormData) {
    setErro(null);
    setSalvo(false);
    try {
      await CriancasService.update(criancaId, {
        ...formularioParaCadastro(values),
        consentimentoImagem,
        ...(foto && { foto }),
      });
      setFoto(null);
      setFotoPreview(null);
      setSalvo(true);
      recarregarFilhos();
      crianca.reload();
    } catch (err) {
      setErro(getApiErrorMessage(err));
    }
  }

  if (crianca.loading) {
    return (
      <div role="status" aria-label="Carregando…">
        <div className={shell.pushHeader}>
          <Skeleton width={38} height={38} radius="50%" />
          <Skeleton width={150} height={16} />
        </div>
        <div className={styles.section}>
          <div className={styles.card}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} width="100%" height={46} radius={14} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (crianca.error || !crianca.data) {
    return (
      <div>
        <CabecalhoInterno
          titulo="Editar dados"
          onVoltar={() => router.back()}
        />
        <EstadoDaTela
          acao={
            <Button variant="secondary" onClick={crianca.reload}>
              Tentar de novo
            </Button>
          }
        >
          {crianca.error ?? "Criança não encontrada."}
        </EstadoDaTela>
      </div>
    );
  }

  const c = crianca.data;

  return (
    <div>
      <CabecalhoInterno
        titulo="Editar dados"
        sub={c.nome}
        onVoltar={() => router.back()}
      />

      <FormProvider {...form}>
        <form
          className={styles.wrap}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {erro && (
            <div className={styles.alert} role="alert">
              <AlertCircle size={17} />
              <span>{erro}</span>
            </div>
          )}
          {salvo && (
            <div className={styles.ok} role="status">
              <CheckCircle2 size={16} /> Dados atualizados.
            </div>
          )}

          <div className={styles.formLayout}>
            <div className={styles.photoCol}>
              <div className={styles.photoCard}>
                <FotoField
                  nome={nomeAtual || c.nome}
                  fotoUrl={c.fotoUrl}
                  previewUrl={fotoPreview}
                  bg="var(--color-primary-soft)"
                  label="Foto da criança"
                  hint="A imagem é reduzida no aparelho antes do envio. Salve para aplicar."
                  onSelect={(f, p) => {
                    setFoto(f);
                    setFotoPreview(p);
                  }}
                />
                <div className={styles.photoCardName}>
                  {nomeAtual || c.nome}
                </div>
                <div className={styles.photoCardSub}>
                  {[
                    c.turmaNome ? `Turma ${c.turmaNome}` : null,
                    idade !== null ? textoIdade(idade) : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
            </div>

            <div className={styles.fieldsCol}>
              <div className={styles.section}>
                <div className={styles.sectionHeadRow}>
                  <div className={styles.sectionTitle}>Criança</div>
                  <span className={styles.sectionNote}>
                    CPF, turma e mensalidade só a secretaria altera
                  </span>
                </div>
                <div className={styles.card}>
                  <Input
                    label="Nome completo"
                    error={errors.nome?.message}
                    {...register("nome")}
                  />
                  <DateBRInput
                    label={`Data de nascimento${idade !== null ? ` (${textoIdade(idade)})` : ""}`}
                    error={errors.dataNascimento?.message}
                    {...register("dataNascimento")}
                  />
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Responsáveis</div>
                <p className={styles.sectionHint}>
                  Quem acompanha {c.nome} no app e quem pode retirá-la na
                  escola.
                </p>
                <div className={styles.card}>
                  {responsaveis.fields.map((f, i) => (
                    <Bloco
                      key={f.id}
                      titulo={`Responsável ${i + 1}`}
                      onRemover={
                        responsaveis.fields.length > 1
                          ? () => responsaveis.remove(i)
                          : undefined
                      }
                    >
                      <CamposDoResponsavel
                        indice={i}
                        email={
                          f.usuarioId ? (
                            <div>
                              <Input
                                label="E-mail"
                                type="email"
                                readOnly
                                className={styles.leitura}
                                {...register(`responsaveis.${i}.email`)}
                              />
                              <span className={styles.campoNota}>
                                <Lock size={12} /> É o e-mail de login no app.
                                Para trocar, fale com a escola.
                              </span>
                            </div>
                          ) : !f.email ? (
                            <div>
                              <Input
                                label="E-mail"
                                type="email"
                                readOnly
                                className={styles.leitura}
                                error={errors.responsaveis?.[i]?.email?.message}
                                {...register(`responsaveis.${i}.email`)}
                              />
                              <span className={styles.campoNota}>
                                <Lock size={12} /> Sem acesso ao app. Para
                                liberar, fale com a escola.
                              </span>
                            </div>
                          ) : (
                            <Input
                              label="E-mail"
                              type="email"
                              error={errors.responsaveis?.[i]?.email?.message}
                              {...register(`responsaveis.${i}.email`)}
                            />
                          )
                        }
                      />
                      <div>
                        <label className={campos.check}>
                          <input
                            type="checkbox"
                            disabled
                            {...register(`responsaveis.${i}.podeRetirar`)}
                          />
                          Pode retirar a criança na escola
                        </label>
                        <span className={styles.campoNota}>
                          <Lock size={12} /> Só a secretaria autoriza quem pode
                          retirar a criança.
                        </span>
                      </div>
                    </Bloco>
                  ))}
                  <div className={styles.readonly}>
                    <Lock size={15} className={styles.readonlyIcon} />
                    <span>
                      Só a secretaria adiciona um novo responsável. Fale com a
                      escola para incluir alguém.
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Saúde</div>
                <p className={styles.sectionHint}>
                  Alergias e medicações aparecem em destaque na agenda diária e
                  para a professora.
                </p>
                <div className={styles.card}>
                  <CamposDeSaude />
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Mural de fotos</div>
                <p className={styles.sectionHint}>
                  Controla se {c.nome} pode aparecer nas fotos publicadas pela
                  professora para os responsáveis da turma.
                </p>
                <div className={styles.card}>
                  <label className={campos.check}>
                    <input
                      type="checkbox"
                      checked={consentimentoImagem}
                      onChange={(e) => setConsentimentoImagem(e.target.checked)}
                    />
                    Autorizo a divulgação de imagens de {c.nome} no mural de
                    fotos.
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.footer}>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Salvando…" : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
