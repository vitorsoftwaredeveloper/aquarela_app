import type { Metadata } from "next";
import { RoleGuard } from "@/components";
import { FinanceiroAdminScreen } from "@/features/admin/financeiro/FinanceiroAdminScreen";

export const metadata: Metadata = { title: "Financeiro" };

/** T-18 · Financeiro admin: despesas + inadimplentes — FIN-10/12/14. */
export default function FinanceiroAdminPage() {
  return (
    <RoleGuard role="admin">
      <FinanceiroAdminScreen />
    </RoleGuard>
  );
}
