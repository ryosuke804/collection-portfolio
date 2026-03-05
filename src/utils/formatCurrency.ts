export function formatCurrency(amount: number): string {
  return `¥${amount.toLocaleString("ja-JP")}`;
}

export function formatCurrencyWithSign(amount: number): string {
  const sign = amount >= 0 ? "+" : "";
  return `${sign}¥${amount.toLocaleString("ja-JP")}`;
}
