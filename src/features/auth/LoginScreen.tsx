"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Lock,
  Mail,
  Shield,
  Users,
} from "lucide-react";
import type { Role } from "@/types/user";
import { Input, LogoFull, Splash } from "@/components";
import { evaClass } from "@/features/rotina/EvaCard";
import { NowPanel } from "@/features/rotina/NowPanel";
import type { CorEva } from "@/features/rotina/momentos";
import { WHATSAPP_VISITA } from "@/features/landing/landing.data";
import { useAuth } from "@/contexts/AuthContext";
import { HOME_BY_ROLE } from "@/types/user";
import {
  loginSchema,
  newPasswordSchema,
  type LoginFormData,
  type NewPasswordFormData,
} from "@/schemas/auth";
import { authErrorMessage } from "./authErrors";
import { RECOVERY_PATH } from "./recoveryLink";
import styles from "./auth.module.css";

type Mode = "login" | "newPassword";

const DEMO_ROLES: {
  role: Role;
  label: string;
  icon: React.ReactNode;
  cor: CorEva;
}[] = [
  {
    role: "admin",
    label: "Admin",
    icon: <Shield size={18} aria-hidden />,
    cor: "lilac",
  },
  {
    role: "coordenacao",
    label: "Coordenação",
    icon: <ClipboardList size={18} aria-hidden />,
    cor: "sun",
  },
  {
    role: "professor",
    label: "Professor",
    icon: <GraduationCap size={18} aria-hidden />,
    cor: "grass",
  },
  {
    role: "responsavel",
    label: "Responsável",
    icon: <Users size={18} aria-hidden />,
    cor: "sky",
  },
];

export function LoginScreen({
  initialNotice = null,
}: {
  initialNotice?: string | null;
}) {
  const {
    login,
    confirmNewPassword,
    isAuthenticated,
    role,
    isDevMode,
    devLogin,
  } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(initialNotice);

  // Já autenticado (ou logou agora): manda para a home do papel.
  useEffect(() => {
    if (!isAuthenticated) return;
    if (role) {
      router.replace(HOME_BY_ROLE[role]);
    } else {
      // Logou, mas sem papel (sem grupo no Cognito nem /me no banco).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(
        "Login efetuado, mas sua conta ainda não tem um papel (admin, professor ou responsável). Peça à administração para vincular seu grupo/usuário.",
      );
    }
  }, [isAuthenticated, role, router]);

  // Sessão válida (restaurada ou recém-criada): o efeito acima já está
  // redirecionando — mostra o splash em vez do formulário, que só piscaria.
  const redirecting = isAuthenticated && !!role;

  function switchMode(next: Mode) {
    setError(null);
    setNotice(null);
    setMode(next);
  }

  async function handleLogin({ email, password }: LoginFormData) {
    setError(null);
    setNotice(null);
    try {
      const step = await login(email, password);
      if (!step.done && step.challenge === "NEW_PASSWORD") {
        switchMode("newPassword");
      } else if (!step.done) {
        setError("Este método de login ainda não é suportado.");
      }
      // step.done → o efeito acima redireciona.
    } catch (err) {
      console.error("[auth] falha no login:", err);
      setError(authErrorMessage(err));
    }
  }

  async function handleNewPassword({ password }: NewPasswordFormData) {
    setError(null);
    try {
      const step = await confirmNewPassword(password);
      if (!step.done)
        setError("Não foi possível definir a senha. Tente de novo.");
    } catch (err) {
      setError(authErrorMessage(err));
    }
  }

  if (redirecting) return <Splash label="Entrando…" />;

  return (
    <div className={`rotina ${styles.page}`}>
      <header className={styles.top}>
        <Link href="/" className={styles.backSite}>
          <ArrowLeft size={18} strokeWidth={2.5} aria-hidden />
          Voltar ao site
        </Link>
      </header>

      <div className={styles.layout}>
        <aside className={styles.aside}>
          <NowPanel />
        </aside>

        <main className={styles.board}>
          <Link
            href="/"
            className={styles.logo}
            aria-label="Aquarela Kids, início"
          >
            <LogoFull maxWidth={150} />
          </Link>

          {mode !== "login" && (
            <button
              type="button"
              className={styles.back}
              onClick={() => switchMode("login")}
            >
              <ArrowLeft size={16} strokeWidth={2.5} aria-hidden /> Voltar ao
              login
            </button>
          )}

          {notice && (
            <div className={styles.notice} role="status">
              <CheckCircle2 size={18} aria-hidden />
              <span>{notice}</span>
            </div>
          )}
          {error && (
            <div className={styles.alert} role="alert">
              <AlertCircle size={18} aria-hidden />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" && <LoginForm onSubmit={handleLogin} />}
          {mode === "newPassword" && (
            <NewPasswordForm onSubmit={handleNewPassword} />
          )}

          {mode === "login" && isDevMode && (
            <div className={styles.demo}>
              <p className={styles.demoLabel}>Entrar como (demo)</p>
              <div className={styles.demoGrid}>
                {DEMO_ROLES.map((d) => (
                  <button
                    key={d.role}
                    type="button"
                    className={`${evaClass(d.cor)} ${styles.demoBtn}`}
                    onClick={() => devLogin(d.role)}
                  >
                    {d.icon}
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === "login" && (
            <p className={styles.footerNote}>
              Ainda não é da Aquarela?{" "}
              <a
                href={WHATSAPP_VISITA}
                target="_blank"
                rel="noopener noreferrer"
              >
                Agende uma visita
              </a>{" "}
              ou <Link href="/simulador">simule a mensalidade</Link>.
            </p>
          )}
        </main>
      </div>
    </div>
  );
}

/* ---------------- Sub-formulários (cada um com seu useForm) ---------------- */

function LoginForm({
  onSubmit,
}: {
  onSubmit: (d: LoginFormData) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: yupResolver(loginSchema) });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <h1 className={styles.formTitle}>Entrar</h1>
      <p className={styles.formHint}>
        Use o e-mail cadastrado na escola. Vale para famílias, educadoras e
        administração.
      </p>
      <div className={styles.fields}>
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          leftIcon={<Mail size={18} />}
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Senha"
          type="password"
          autoComplete="current-password"
          leftIcon={<Lock size={18} />}
          error={errors.password?.message}
          {...register("password")}
        />
      </div>
      <Link href={RECOVERY_PATH} className={styles.forgotLink}>
        Esqueci minha senha
      </Link>
      <button type="submit" className={styles.submit} disabled={isSubmitting}>
        {isSubmitting ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

function NewPasswordForm({
  onSubmit,
}: {
  onSubmit: (d: NewPasswordFormData) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordFormData>({
    resolver: yupResolver(newPasswordSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <h1 className={styles.formTitle}>Crie sua senha</h1>
      <p className={styles.formHint}>
        Primeiro acesso: defina uma senha própria para continuar.
      </p>
      <div className={styles.fields}>
        <Input
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          leftIcon={<Lock size={18} />}
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          placeholder="Repita a senha"
          leftIcon={<Lock size={18} />}
          error={errors.confirm?.message}
          {...register("confirm")}
        />
      </div>
      <button type="submit" className={styles.submit} disabled={isSubmitting}>
        {isSubmitting ? "Salvando…" : "Definir senha e entrar"}
      </button>
    </form>
  );
}
