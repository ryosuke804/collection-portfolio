import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";
import { formatCurrency, formatCurrencyWithSign } from "../../utils/formatCurrency";

interface Props {
  totalValue: number;
  totalCost: number;
  totalPnL: number;
  totalPnLPercent: number;
}

export default function SummaryCard({
  totalValue,
  totalCost,
  totalPnL,
  totalPnLPercent,
}: Props) {
  const pnlColor = totalPnL >= 0 ? Colors.gain : Colors.loss;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>総資産額</Text>
      <Text style={styles.totalValue}>{formatCurrency(totalValue)}</Text>

      <View style={styles.row}>
        <View style={styles.item}>
          <Text style={styles.subLabel}>投資額</Text>
          <Text style={styles.subValue}>{formatCurrency(totalCost)}</Text>
        </View>
        <View style={styles.item}>
          <Text style={styles.subLabel}>損益</Text>
          <Text style={[styles.subValue, { color: pnlColor }]}>
            {formatCurrencyWithSign(totalPnL)}
          </Text>
        </View>
        <View style={styles.item}>
          <Text style={styles.subLabel}>損益率</Text>
          <Text style={[styles.subValue, { color: pnlColor }]}>
            {totalPnLPercent >= 0 ? "+" : ""}
            {totalPnLPercent.toFixed(1)}%
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  totalValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
    marginVertical: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
  },
  item: { alignItems: "center" },
  subLabel: { fontSize: 12, color: Colors.textSecondary },
  subValue: { fontSize: 15, fontWeight: "600", color: Colors.text, marginTop: 2 },
});
