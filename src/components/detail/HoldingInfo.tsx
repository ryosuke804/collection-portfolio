import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";
import { CONDITION_LABELS } from "../../constants/condition";
import { formatCurrency, formatCurrencyWithSign } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import type { HoldingRow } from "../../types";

interface Props {
  holding: HoldingRow;
  latestPrice: number | null;
}

export default function HoldingInfo({ holding, latestPrice }: Props) {
  const totalCost = holding.purchasePrice * holding.quantity;
  const totalValue = latestPrice !== null ? latestPrice * holding.quantity : null;
  const pnl = !holding.selfPulled && totalValue !== null ? totalValue - totalCost : null;
  const pnlPercent = pnl !== null && totalCost > 0 ? (pnl / totalCost) * 100 : null;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>保有情報</Text>

      <Row label="状態" value={CONDITION_LABELS[holding.condition] ?? holding.condition} />
      <Row label="枚数" value={`${holding.quantity}枚`} />
      <Row label="購入単価" value={formatCurrency(holding.purchasePrice)} />
      <Row label="購入日" value={formatDate(holding.purchaseDate)} />
      <Row label="取得総額" value={formatCurrency(totalCost)} />
      {holding.selfPulled && <Row label="損益集計" value="対象外（自引き）" />}

      {latestPrice !== null && (
        <>
          <View style={styles.divider} />
          <Row label="現在価格" value={formatCurrency(latestPrice)} />
          <Row label="評価額" value={formatCurrency(totalValue ?? 0)} />
          {pnl !== null && (
            <Row
              label="損益"
              value={formatCurrencyWithSign(pnl)}
              valueColor={pnl >= 0 ? Colors.gain : Colors.loss}
            />
          )}
          {pnlPercent !== null && (
            <Row
              label="損益率"
              value={`${pnlPercent >= 0 ? "+" : ""}${pnlPercent.toFixed(1)}%`}
              valueColor={pnlPercent >= 0 ? Colors.gain : Colors.loss}
            />
          )}
        </>
      )}

      {holding.note ? (
        <>
          <View style={styles.divider} />
          <Text style={styles.noteLabel}>メモ</Text>
          <Text style={styles.noteText}>{holding.note}</Text>
        </>
      ) : null}
    </View>
  );
}

function Row({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  rowLabel: { fontSize: 14, color: Colors.textSecondary },
  rowValue: { fontSize: 14, fontWeight: "600", color: Colors.text },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  noteLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  noteText: { fontSize: 14, color: Colors.text, lineHeight: 20 },
});
