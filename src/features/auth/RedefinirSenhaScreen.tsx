"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { confirmResetPassword, resetPassword } from "aws-amplify/auth";
import { AlertCircle, Lock, Mail } from "lucide-react";
import { Button, Input } from "@/components";
import {
  forgotRequestSchema,
  newPasswordSchema,
  type ForgotRequestFormData,
  type NewPasswordFormData,
} from "@/schemas/auth";
import { authErrorMessage } from "./authErrors";
import {
  isDeadLinkError,
  isUnknownUserError,
  parseRecoveryHash,
  PASSWORD_CHANGED_QUERY,
  type RecoveryLink,
} from "./recoveryLink";
import { RecadoCard } from "./RecadoCard";
import styles from "./recado.module.css";

const RESEND_COOLDOWN_SECONDS = 30;

type Phase =
  | { kind: "request" }
  | { kind: "sent"; email: string }
  | { kind: "newPassword"; link: RecoveryLink }
  | { kind: "expired" };

function phaseFromLocation(): Phase {
  const link = parseRecoveryHash(window.location.hash);
  return link ? { kind: "newPassword", link } : { kind: "request" };
}

export function RedefinirSenhaScreen() {
  const [phase, setPhase] = useState<Phase>(phaseFromLocation);

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const askAgain = useCallback(() => setPhase({ kind: "request" }), []);

  switch (phase.kind) {
    case "request":
      return (
        <RequestStep onSent={(email) => setPhase({ kind: "sent", email })} />
      );
    case "sent":
      return <SentStep email={phase.email} onChangeEmail={askAgain} />;
    case "newPassword":
      return (
        <NewPasswordStep
          link={phase.link}
          onDeadLink={() => setPhase({ kind: "expired" })}
        />
      );
    case "expired":
      return <ExpiredStep onAskAgain={askAgain} />;
  }
}

async function requestLink(email: string): Promise<void> {
  try {
    await resetPassword({ username: email.trim().toLowerCase() });
  } catch (err) {
    if (isUnknownUserError(err)) return;
    throw err;
  }
}

function RequestStep({ onSent }: { onSent: (email: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotRequestFormData>({
    resolver: yupResolver(forgotRequestSchema),
  });

  async function onSubmit({ email }: ForgotRequestFormData) {
    setError(null);
    try {
      await requestLink(email);
      onSent(email.trim());
    } catch (err) {
      setError(authErrorMessage(err));
    }
  }

  return (
    <RecadoCard
      stageKey="request"
      greeting="Esqueceu a senha?"
      message={
        <p>
          Acontece. Diga o e-mail da sua conta e a gente manda um link para
          você criar uma senha nova.
        </p>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="voce@email.com"
          leftIcon={<Mail size={18} />}
          error={errors.email?.message}
          autoFocus
          {...register("email")}
        />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" className={styles.submit} disabled={isSubmitting}>
          {isSubmitting ? "Enviando…" : "Enviar link"}
        </Button>
      </form>
    </RecadoCard>
  );
}

function SentStep({
  email,
  onChangeEmail,
}: {
  email: string;
  onChangeEmail: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  async function resend() {
    setError(null);
    setResending(true);
    try {
      await requestLink(email);
      setResent(true);
      setSecondsLeft(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  const resendLabel = resending
    ? "Reenviando…"
    : secondsLeft > 0
      ? `Reenviar link em ${secondsLeft}s`
      : "Reenviar link";

  return (
    <RecadoCard
      stageKey="sent"
      greeting={resent ? "Mandamos de novo!" : "Recado enviado!"}
      message={
        <>
          <p>
            Se <strong>{email}</strong> tiver conta na Aquarela, o link chega
            em instantes. Olhe também a caixa de spam.
          </p>
          <p>Ele vale por 1 hora e funciona uma vez só.</p>
        </>
      }
    >
      {error && <Alert>{error}</Alert>}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.textButton}
          onClick={resend}
          disabled={secondsLeft > 0 || resending}
        >
          {resendLabel}
        </button>
        <button
          type="button"
          className={styles.textButton}
          onClick={onChangeEmail}
        >
          Usar outro e-mail
        </button>
      </div>
    </RecadoCard>
  );
}

const PASSWORD_INPUT_ID = "nova-senha";
const PASSWORD_HINT_ID = "nova-senha-regras";

function NewPasswordStep({
  link,
  onDeadLink,
}: {
  link: RecoveryLink;
  onDeadLink: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordFormData>({
    resolver: yupResolver(newPasswordSchema),
  });

  async function onSubmit({ password }: NewPasswordFormData) {
    setError(null);
    try {
      await confirmResetPassword({
        username: link.username,
        confirmationCode: link.code,
        newPassword: password,
      });
      router.replace(`/login?${PASSWORD_CHANGED_QUERY}`);
    } catch (err) {
      if (isDeadLinkError(err)) {
        onDeadLink();
        return;
      }
      setError(authErrorMessage(err));
    }
  }

  return (
    <RecadoCard
      stageKey="newPassword"
      greeting="Quase lá!"
      message={<p>Escolha uma senha nova e repita igualzinho embaixo.</p>}
    >
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.fields}>
          <div>
            <Input
              id={PASSWORD_INPUT_ID}
              label="Nova senha"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              leftIcon={<Lock size={18} />}
              error={errors.password?.message}
              aria-describedby={
                errors.password
                  ? `${PASSWORD_INPUT_ID}-error ${PASSWORD_HINT_ID}`
                  : PASSWORD_HINT_ID
              }
              autoFocus
              {...register("password")}
            />
            <p id={PASSWORD_HINT_ID} className={styles.hint}>
              Use 8 caracteres ou mais, misturando letras maiúsculas,
              minúsculas, números e um símbolo.
            </p>
          </div>
          <Input
            label="Repita a senha"
            type="password"
            autoComplete="new-password"
            placeholder="A mesma senha de cima"
            leftIcon={<Lock size={18} />}
            error={errors.confirm?.message}
            {...register("confirm")}
          />
        </div>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" className={styles.submit} disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar nova senha"}
        </Button>
      </form>
    </RecadoCard>
  );
}

function ExpiredStep({ onAskAgain }: { onAskAgain: () => void }) {
  return (
    <RecadoCard
      stageKey="expired"
      greeting="Esse link venceu"
      message={
        <p>
          O link vale por 1 hora e funciona uma vez só. Peça outro que a gente
          manda rapidinho.
        </p>
      }
    >
      <div className={styles.form}>
        <Button type="button" className={styles.submit} onClick={onAskAgain}>
          Pedir outro link
        </Button>
      </div>
    </RecadoCard>
  );
}

function Alert({ children }: { children: string }) {
  return (
    <div className={styles.alert} role="alert">
      <AlertCircle size={18} aria-hidden />
      <span>{children}</span>
    </div>
  );
}
