"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { HOME_BY_ROLE, type Role } from "@/types/user";
import { Button } from "../Button/Button";
import { EstadoDaTela } from "../EstadoDaTela/EstadoDaTela";
import { Splash } from "../Splash/Splash";

/**
 * Guarda de rota por papel (UX apenas — a autorização real é do backend).
 * Redireciona para /login se deslogado, ou para a home do papel correto se o
 * usuário não pertence ao grupo desta rota.
 */
export function RoleGuard({
  role,
  children,
}: {
  role: Role | Role[];
  children: React.ReactNode;
}) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const permitidos = Array.isArray(role) ? role : [role];
  const autorizado = !!user?.role && permitidos.includes(user.role);

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    if (user?.role && !autorizado) {
      router.replace(HOME_BY_ROLE[user.role]);
    }
  }, [loading, isAuthenticated, user?.role, autorizado, router]);

  // Mesmo splash da restauração de sessão: enquanto o papel não é conhecido (ou
  // o redirecionamento não terminou) a tela nunca pisca conteúdo de outro papel.
  if (!loading && isAuthenticated && !user?.role) {
    return (
      <EstadoDaTela
        selo="Acesso sem perfil"
        acao={
          <Button variant="secondary" onClick={() => void logout()}>
            Sair
          </Button>
        }
      >
        Sua conta ainda não tem um perfil liberado. Fale com a escola ou entre
        de novo mais tarde.
      </EstadoDaTela>
    );
  }

  if (loading || !isAuthenticated || !autorizado) {
    return <Splash />;
  }

  return <>{children}</>;
}
