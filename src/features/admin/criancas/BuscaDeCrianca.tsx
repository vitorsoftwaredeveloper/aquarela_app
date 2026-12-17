import { Baby, Search } from "lucide-react";
import { Input } from "@/components";

export function BuscaDeCrianca({
  busca,
  onChange,
}: {
  busca: string;
  onChange: (busca: string) => void;
}) {
  return (
    <Input
      placeholder="Buscar por nome…"
      leftIcon={<Search size={18} />}
      value={busca}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Buscar criança"
    />
  );
}

export const listaDeCriancasVazia = (
  busca: string,
  textoSemCadastro: string,
) => ({
  icon: <Baby size={24} />,
  title: busca ? "Nenhum resultado" : "Nenhuma criança cadastrada",
  text: busca ? "Tente outro nome." : textoSemCadastro,
});

export function ResponsavelPrincipal({
  responsavel,
  className,
}: {
  responsavel?: { nome: string; parentesco?: string };
  className: string;
}) {
  return (
    <>
      <div>{responsavel?.nome ?? "—"}</div>
      {responsavel?.parentesco && (
        <div className={className}>{responsavel.parentesco}</div>
      )}
    </>
  );
}
