export const RARITY_OPTIONS = [
  { label: "C (コモン)", value: "C" },
  { label: "U (アンコモン)", value: "U" },
  { label: "R (レア)", value: "R" },
  { label: "RR (ダブルレア)", value: "RR" },
  { label: "RRR (トリプルレア)", value: "RRR" },
  { label: "SR (スーパーレア)", value: "SR" },
  { label: "SAR (スペシャルアートレア)", value: "SAR" },
  { label: "UR (ウルトラレア)", value: "UR" },
  { label: "AR (アートレア)", value: "AR" },
  { label: "CSR", value: "CSR" },
  { label: "CHR", value: "CHR" },
  { label: "S (キラ)", value: "S" },
  { label: "ACE", value: "ACE" },
  { label: "その他", value: "OTHER" },
] as const;

export const RARITY_LABELS: Record<string, string> = Object.fromEntries(
  RARITY_OPTIONS.map((r) => [r.value, r.label])
);
