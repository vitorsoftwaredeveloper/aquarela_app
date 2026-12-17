"use client";

import type { ComponentProps } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Input } from "../Input/Input";
import { maskCPF, maskPhone } from "@/utils/mascaras";

const MASCARAS = {
  cpf: { aplicar: maskCPF, label: "CPF", placeholder: "000.000.000-00" },
  telefone: {
    aplicar: maskPhone,
    label: "Telefone",
    placeholder: "(11) 90000-0000",
  },
};

type CampoMascaradoProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  mascara: keyof typeof MASCARAS;
} & Omit<ComponentProps<typeof Input>, "name" | "value" | "onChange">;

export function CampoMascarado<T extends FieldValues>({
  control,
  name,
  mascara,
  ...input
}: CampoMascaradoProps<T>) {
  const {
    field: { ref, value, onChange, ...campo },
    fieldState,
  } = useController({ control, name });
  const { aplicar, label, placeholder } = MASCARAS[mascara];

  return (
    <Input
      label={label}
      placeholder={placeholder}
      inputMode="numeric"
      error={fieldState.error?.message}
      {...input}
      {...campo}
      ref={ref}
      value={value ?? ""}
      onChange={(e) => onChange(aplicar(e.target.value))}
    />
  );
}
