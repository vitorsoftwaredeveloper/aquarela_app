import type { Metadata } from "next";
import { Suspense } from "react";
import { MuralScreen } from "@/features/responsavel/MuralScreen";

export const metadata: Metadata = { title: "Mural de fotos" };

export default function MuralPage() {
  return (
    <Suspense>
      <MuralScreen />
    </Suspense>
  );
}
