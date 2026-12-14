import { RoleGuard } from "@/components";
import { PAPEIS_GESTAO } from "@/types/user";
import { PageTitleProvider } from "@/contexts/PageTitleContext";
import { AdminShell } from "@/features/admin/AdminShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard role={PAPEIS_GESTAO}>
      <PageTitleProvider>
        <AdminShell>{children}</AdminShell>
      </PageTitleProvider>
    </RoleGuard>
  );
}
