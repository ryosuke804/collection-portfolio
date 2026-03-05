import React from "react";
import { View, Text, Dimensions, StyleSheet } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { Colors } from "../../constants/colors";

const SCREEN_WIDTH = Dimensions.get("window").width;

interface Props {
  data: { date: string; value: number }[];
}

function getNiceStep(range: number): number {
  if (range <= 0) return 10000;
  const rough = range / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / power;
  if (normalized <= 1) return 1 * power;
  if (normalized <= 2) return 2 * power;
  if (normalized <= 5) return 5 * power;
  return 10 * power;
}

function getAxisConfig(values: number[]) {
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = maxValue - minValue;

  const minimumStep = maxValue >= 1000000 ? 50000 : maxValue >= 200000 ? 10000 : 1000;
  const step = Math.max(minimumStep, getNiceStep(range || maxValue || 1));

  const roundedMin = Math.floor(minValue / step) * step;
  const roundedMaxBase = Math.ceil(maxValue / step) * step;
  const roundedMax = roundedMaxBase === roundedMin ? roundedMin + step : roundedMaxBase;
  const segments = Math.max(2, Math.round((roundedMax - roundedMin) / step));

  return { roundedMin, roundedMax, segments };
}

export default function AssetLineChart({ data }: Props) {
  if (data.length < 2) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>資産推移</Text>
        <Text style={styles.empty}>価格データが2日分以上あるとグラフが表示されます</Text>
      </View>
    );
  }

  const sliced = data.length > 30 ? data.slice(data.length - 30) : data;
  const labels = sliced.map((d) => d.date.slice(5));
  const values = sliced.map((d) => d.value);
  const axis = getAxisConfig(values);

  const showEvery = Math.max(1, Math.floor(labels.length / 5));
  const displayLabels = labels.map((l, i) => (i % showEvery === 0 ? l : ""));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>資産推移</Text>
      <LineChart
        data={{
          labels: displayLabels,
          datasets: [
            { data: values },
            {
              data: [axis.roundedMin, axis.roundedMax],
              color: () => "rgba(0,0,0,0)",
              strokeWidth: 0,
            },
          ],
        }}
        width={SCREEN_WIDTH - 24}
        height={200}
        yAxisLabel=""
        yAxisSuffix=""
        segments={axis.segments}
        formatYLabel={(v) => `${Math.round(Number(v)).toLocaleString()}`}
        chartConfig={{
          backgroundColor: Colors.surface,
          backgroundGradientFrom: Colors.surface,
          backgroundGradientTo: Colors.surface,
          color: (opacity = 1) => `rgba(230, 57, 70, ${opacity})`,
          labelColor: () => Colors.textSecondary,
          propsForDots: { r: "3" },
          decimalPlaces: 0,
        }}
        withShadow={false}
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
    paddingVertical: 32,
  },
});
