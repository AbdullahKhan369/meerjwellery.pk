/** Cells that a spreadsheet could run as a formula get a leading apostrophe. */
export function csvCell(value: string | number | null | undefined): string {
  let s = String(value ?? "");
  if (/^\s*[=+\-@]/.test(s) || /^[\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
export const csv = (rows: (string | number | null | undefined)[][]) => "\uFEFF" + rows.map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
