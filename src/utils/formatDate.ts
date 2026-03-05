export function formatDate(dateStr: string): string {
  if (!dateStr || dateStr === "unknown") return "不明";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "不明";
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

export function toISODateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function nowISO(): string {
  return new Date().toISOString();
}
