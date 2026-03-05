import React, { useState, useCallback } from "react";
import { ScrollView, View, Text, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useDashboardStore } from "../stores/useDashboardStore";
import { useCardStore } from "../stores/useCardStore";
import { usePriceStore } from "../stores/usePriceStore";
import { fetchApparelPrice } from "../services/snkrdunk";
import { Colors } from "../constants/colors";
import { formatCurrency } from "../utils/formatCurrency";
import { calcCardValue, calcCardPnLPercent } from "../utils/calculations";
import SummaryCard from "../components/dashboard/SummaryCard";
import AssetLineChart from "../components/dashboard/AssetLineChart";
import Button from "../components/ui/Button";

export default function DashboardScreen() {
  const recompute = useDashboardStore((s) => s.recompute);
  const totalValue = useDashboardStore((s) => s.totalValue);
  const totalCost = useDashboardStore((s) => s.totalCost);
  const totalPnL = useDashboardStore((s) => s.totalPnL);
  const totalPnLPercent = useDashboardStore((s) => s.totalPnLPercent);
  const assetHistory = useDashboardStore((s) => s.assetHistory);

  const loadCards = useCardStore((s) => s.loadCards);
  const cards = useCardStore((s) => s.cards);
  const loadLatestPrices = usePriceStore((s) => s.loadLatestPrices);
  const latestPrices = usePriceStore((s) => s.latestPrices);
  const addPrice = usePriceStore((s) => s.addPrice);

  const [updating, setUpdating] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadCards();
      loadLatestPrices();
      recompute();
    }, [])
  );

  // Bulk price update from Snkrdunk
  const handleBulkUpdate = async () => {
    setUpdating(true);
    try {
      let matched = 0;

      // Only update cards with snkrdunkId linked
      const linkedCards = cards.filter((c) => c.snkrdunkId);

      for (const card of linkedCards) {
        try {
          const condition = card.holdings[0]?.condition ?? "A";
          const result = await fetchApparelPrice(card.snkrdunkId!, condition);
          if (result && result.minPrice > 0) {
            addPrice(card.id, result.minPrice, "snkrdunk");
            matched++;
          }
        } catch {
          // Skip individual failures
        }
      }

      loadLatestPrices();
      recompute();

      const unlinked = cards.length - linkedCards.length;
      Alert.alert(
        "価格更新完了",
        `${matched}/${linkedCards.length} 件の価格を更新しました` +
          (unlinked > 0 ? `\n（未連携: ${unlinked}件）` : "")
      );
    } catch (e) {
      Alert.alert("更新エラー", "スニダンからの価格取得に失敗しました。");
    } finally {
      setUpdating(false);
    }
  };

  // Top gainers/losers
  const cardsWithPrices = cards
    .map((c) => ({
      ...c,
      latestPrice: latestPrices[c.id] ?? null,
    }))
    .filter((c) => c.latestPrice !== null);

  const topGainers = [...cardsWithPrices]
    .sort((a, b) => calcCardPnLPercent(b) - calcCardPnLPercent(a))
    .slice(0, 5);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <SummaryCard
        totalValue={totalValue}
        totalCost={totalCost}
        totalPnL={totalPnL}
        totalPnLPercent={totalPnLPercent}
      />

      {/* Bulk price update */}
      {cards.length > 0 && (
        <View style={styles.updateContainer}>
          <Button
            title={updating ? "更新中..." : "スニダンから一括価格更新"}
            onPress={handleBulkUpdate}
            disabled={updating}
          />
          {updating && (
            <ActivityIndicator
              size="small"
              color={Colors.primary}
              style={{ marginTop: 8 }}
            />
          )}
        </View>
      )}

      <AssetLineChart data={assetHistory} />

      {/* Top cards by P&L */}
      {topGainers.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>損益ランキング</Text>
          {topGainers.map((card, i) => {
            const pnlPct = calcCardPnLPercent(card);
            const value = calcCardValue(card);
            return (
              <View key={card.id} style={styles.rankItem}>
                <Text style={styles.rank}>{i + 1}</Text>
                <View style={styles.rankInfo}>
                  <Text style={styles.rankName} numberOfLines={1}>
                    {card.name}
                  </Text>
                  <Text style={styles.rankValue}>
                    {formatCurrency(value)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.rankPnl,
                    { color: pnlPct >= 0 ? Colors.gain : Colors.loss },
                  ]}
                >
                  {pnlPct >= 0 ? "+" : ""}{pnlPct.toFixed(1)}%
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {cards.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            カード/ボックスタブから商品を追加すると{"\n"}ポートフォリオが表示されます
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  updateContainer: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  section: {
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
  rankItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rank: {
    width: 24,
    fontSize: 15,
    fontWeight: "bold",
    color: Colors.textSecondary,
  },
  rankInfo: { flex: 1, marginRight: 8 },
  rankName: { fontSize: 14, fontWeight: "600", color: Colors.text },
  rankValue: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  rankPnl: { fontSize: 14, fontWeight: "bold" },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
});
