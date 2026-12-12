import type { Metadata } from "next";
import { RedefinirSenhaEntry } from "@/features/auth/RedefinirSenhaEntry";

export const metadata: Metadata = {
  title: "Redefinir senha",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function RedefinirSenhaPage() {
  return <RedefinirSenhaEntry />;
}
