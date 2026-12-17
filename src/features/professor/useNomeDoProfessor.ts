import { useAuth } from "@/contexts/AuthContext";

export function useNomeDoProfessor(): string {
  const { user } = useAuth();
  return user?.name ?? user?.email ?? "Professor(a)";
}
