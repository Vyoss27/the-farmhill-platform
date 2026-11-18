/**
 * Sel CSV aman: kutip ganda di-escape, dan sel teks yang diawali = + - @ (atau tab/CR) diberi apostrof
 * di depan supaya Excel/Sheets tidak menjalankannya sebagai rumus (CSV injection — nama pelanggan datang
 * dari form checkout publik).
 */
export function csvCell(value: string | number): string {
  let s = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\n");
}
