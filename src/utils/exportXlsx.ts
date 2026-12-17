import * as XLSX from "xlsx";

/**
 * Exporta linhas para `.xlsx` (FIN-14). As chaves do objeto viram o cabeçalho,
 * então passe os rótulos já em português.
 */
export function exportToXlsx(
  rows: Record<string, string | number>[],
  filename: string,
  sheetName = "Dados",
): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filename);
}
