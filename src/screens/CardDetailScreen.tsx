import React, { useState, useCallback } from "react";
import { ScrollView, View, Text, Alert, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { CardsStackParamList } from "../types";
import { useCardStore } from "../stores/useCardStore";
import { usePriceStore } from "../stores/usePriceStore";
import { Colors } from "../constants/colors";
import { RARITY_LABELS } from "../constants/rarity";
import { formatCurrency } from "../utils/formatCurrency";
import HoldingInfo from "../components/detail/HoldingInfo";
import PriceChart from "../components/detail/PriceChart";
import PriceInputModal from "../components/card/PriceInputModal";
import Button from "../components/ui/Button";

type Props = NativeStackScreenProps<CardsStackParamList, "CardDetail">;

export default function CardDetailScreen({ route, navigation }: Props) {
  const { cardId } = route.params;
  const cards = useCardStore((s) => s.cards);
  const loadCards = useCardStore((s) => s.loadCards);
  const deleteCard = useCardStore((s) => s.deleteCard);
  const latestPrices = usePriceStore((s) => s.latestPrices);
  const loadLatestPrices = usePriceStore((s) => s.loadLatestPrices);
  const addPrice = usePriceStore((s) => s.addPrice);

  const [priceModalVisible, setPriceModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadCards();
      loadLatestPrices();
    }, [])
  );

  const card = cards.find((c) => c.id === cardId);
  if (!card) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>カードが見つかりません</Text>
      </View>
    );
  }

  const latestPrice = latestPrices[cardId] ?? null;

  const handleDelete = () => {
    Alert.alert("削除確認", `「${card.name}」を削除しますか？`, [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: async () => {
          await deleteCard(cardId);
          navigation.goBack();
        },
      },
    ]);
  };

  const handlePriceSubmit = (price: number) => {
    addPrice(cardId, price);
    setPriceModalVisible(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Card Header */}
      <View style={styles.header}>
        {card.imageUrl ? (
          <Image
            source={{ uri: card.imageUrl }}
            style={styles.cardImage}
            contentFit="contain"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.emoji}>🃏</Text>
          </View>
        )}
        <Text style={styles.cardName}>{card.name}</Text>
        <Text style={styles.cardSub}>
          {card.setName ? `${card.setName} ` : ""}
          {card.cardNumber ? `#${card.cardNumber} ` : ""}
          {card.rarity ? RARITY_LABELS[card.rarity] ?? card.rarity : ""}
        </Text>
        {card.snkrdunkId && (
          <Text style={styles.linkedBadge}>
            スニダン連携済 (ID: {card.snkrdunkId})
          </Text>
        )}
        {latestPrice !== null && (
          <Text style={styles.currentPrice}>
            現在価格: {formatCurrency(latestPrice)}
          </Text>
        )}
      </View>

      {/* Price Button */}
      <View style={styles.priceButtonContainer}>
        <Button
          title="手動で価格入力"
          variant="secondary"
          onPress={() => setPriceModalVisible(true)}
        />
      </View>

      {/* Price Chart */}
      <PriceChart cardId={cardId} />

      {/* Holdings */}
      {card.holdings.map((holding) => (
        <HoldingInfo key={holding.id} holding={holding} latestPrice={latestPrice} />
      ))}

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title="編集"
          variant="secondary"
          onPress={() => {
            const holding = card.holdings[0];
            if (holding) {
              navigation.navigate("CardForm", {
                mode: "edit",
                cardId: card.id,
                holdingId: holding.id,
              });
            }
          }}
        />
        <Button
          title="削除"
          variant="danger"
          onPress={handleDelete}
          style={{ marginTop: 12 }}
        />
      </View>

      <PriceInputModal
        visible={priceModalVisible}
        cardName={card.name}
        onClose={() => setPriceModalVisible(false)}
        onSubmit={handlePriceSubmit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  errorText: { fontSize: 16, color: Colors.danger },
  header: {
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cardImage: {
    width: 120,
    height: 168,
    borderRadius: 8,
    marginBottom: 12,
  },
  imagePlaceholder: {
    width: 120,
    height: 168,
    backgroundColor: Colors.secondaryLight,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  emoji: { fontSize: 48 },
  cardName: { fontSize: 22, fontWeight: "bold", color: Colors.text },
  cardSub: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  linkedBadge: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: "bold",
    marginTop: 4,
  },
  currentPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.primary,
    marginTop: 8,
  },
  priceButtonContainer: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  actions: {
    paddingHorizontal: 12,
    paddingTop: 20,
  },
});
