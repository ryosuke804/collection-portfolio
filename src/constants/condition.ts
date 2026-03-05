export const CONDITION_OPTIONS = [
  { label: "A（美品）", value: "A", snkrdunkOptionId: 18 },
  { label: "B（良品）", value: "B", snkrdunkOptionId: 19 },
  { label: "C（並）", value: "C", snkrdunkOptionId: 20 },
  { label: "D（傷あり）", value: "D", snkrdunkOptionId: 21 },
  { label: "PSA10", value: "PSA10", snkrdunkOptionId: 22 },
  { label: "PSA9", value: "PSA9", snkrdunkOptionId: 23 },
  { label: "PSA8以下", value: "PSA8以下", snkrdunkOptionId: 24 },
  { label: "BGS10 BL", value: "BGS10 BL", snkrdunkOptionId: 25 },
  { label: "BGS10 GL", value: "BGS10 GL", snkrdunkOptionId: 26 },
  { label: "BGS9.5", value: "BGS9.5", snkrdunkOptionId: 27 },
  { label: "BGS9以下", value: "BGS9以下", snkrdunkOptionId: 28 },
  { label: "ARS10+", value: "ARS10+", snkrdunkOptionId: 29 },
  { label: "ARS10", value: "ARS10", snkrdunkOptionId: 30 },
  { label: "ARS9", value: "ARS9", snkrdunkOptionId: 31 },
  { label: "ARS8以下", value: "ARS8以下", snkrdunkOptionId: 32 },
] as const;

export const BOX_CONDITION_OPTIONS = [
  { label: "シュリンク有", value: "shrink_yes" },
  { label: "シュリンク無", value: "shrink_no" },
] as const;

export const CONDITION_LABELS: Record<string, string> = Object.fromEntries(
  [
    ...CONDITION_OPTIONS.map((c) => [c.value, c.label]),
    ...BOX_CONDITION_OPTIONS.map((c) => [c.value, c.label]),
  ]
);

/** Map condition value to snkrdunk sales chart option ID */
export function getSnkrdunkOptionId(condition: string): number | null {
  const opt = CONDITION_OPTIONS.find((c) => c.value === condition);
  return opt?.snkrdunkOptionId ?? null;
}
