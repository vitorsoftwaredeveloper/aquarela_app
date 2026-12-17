import { FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components";

export function BotoesExportar({
  onPdf,
  onExcel,
  disabled,
}: {
  onPdf: () => void;
  onExcel: () => void;
  disabled: boolean;
}) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Button variant="secondary" size="sm" onClick={onPdf} disabled={disabled}>
        <FileText size={16} /> PDF
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={onExcel}
        disabled={disabled}
      >
        <FileSpreadsheet size={16} /> Excel
      </Button>
    </div>
  );
}
