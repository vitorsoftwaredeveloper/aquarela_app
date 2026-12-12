import type { Metadata } from "next";
import { LoginScreen } from "@/features/auth/LoginScreen";
import {
  PASSWORD_CHANGED_NOTICE,
  PASSWORD_CHANGED_VALUE,
} from "@/features/auth/recoveryLink";

export const metadata: Metadata = { title: "Entrar" };

/** T-03 · Login (Cognito/Amplify v6) — épico 0 (INF-08). */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ senha?: string }>;
}) {
  const { senha } = await searchParams;
  return (
    <LoginScreen
      initialNotice={senha === PASSWORD_CHANGED_VALUE ? PASSWORD_CHANGED_NOTICE : null}
    />
  );
}
