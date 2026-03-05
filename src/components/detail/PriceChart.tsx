import React, { useState, useEffect } from "react";
import { View, Text, Dimensions, StyleSheet } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { usePriceStore } from "../../stores/usePriceStore";
import { Colors } from "../../constants/colors";
import type { PriceHistoryRow } from "../../types";

const SCREEN_WIDTH = Dimensions.get("window").width;

interface Props {
  cardId: string;
}

export default function PriceChart({ cardId }: Props) {
  const getPriceHistory = usePriceStore((s) => s.getPriceHistory);
  const [history, setHistory] = useState<PriceHistoryRow[]>([]);

  useEffect(() => {
    setHistory(getPriceHistory(cardId));
  }, [cardId]);

  if (history.length < 2) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>価格推移</Text>
        <Text style={styles.empty}>
          価格を2回以上入力するとグラフが表示されます
        </Text>
      </View>
    );
  }

  const labels = history.map((h) => h.fetchedAt.slice(5, 10)); // MM-DD
  const values = history.map((h) => h.price);

  const showEvery = Math.max(1, Math.floor(labels.length / 5));
  const displayLabels = labels.map((l, i) => (i % showEvery === 0 ? l : ""));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>価格推移</Text>
      <LineChart
        data={{
          labels: displayLabels,
          datasets: [{ data: values }],
        }}
        width={SCREEN_WIDTH - 48}
        height={180}
        yAxisLabel="¥"
        yAxisSuffix=""
        chartConfig={{
          backgroundColor: Colors.surface,
          backgroundGradientFrom: Colors.surface,
          backgroundGradientTo: Colors.surface,
          color: (opacity = 1) => `rgba(69, 123, 157, ${opacity})`,
          labelColor: () => Colors.textSecondary,
          propsForDots: { r: "4" },
          decimalPlaces: 0,
        }}
        bezier
        style={styles.chart}
      />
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
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 12,
  },
  chart: { borderRadius: 8 },
  empty: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingVertical: 24,
  },
});
