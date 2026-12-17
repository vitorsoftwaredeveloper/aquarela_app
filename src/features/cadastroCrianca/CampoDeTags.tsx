"use client";

import type { ComponentProps } from "react";
import { useController, useFormContext } from "react-hook-form";
import { TagInput } from "@/components";
import type { CriancaResponsavelFormData } from "@/schemas/crianca";

type CampoDeTagsProps = {
  name:
    | "saude.alergias"
    | "saude.restricoesAlimentares"
    | "saude.condicoesAtipicas";
} & Omit<ComponentProps<typeof TagInput>, "value" | "onChange">;

export function CampoDeTags({ name, ...campo }: CampoDeTagsProps) {
  const { control } = useFormContext<CriancaResponsavelFormData>();
  const { field } = useController({ control, name });
  return (
    <TagInput {...campo} value={field.value ?? []} onChange={field.onChange} />
  );
}
