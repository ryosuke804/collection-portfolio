import React from "react";
import { TouchableOpacity, View, Text, StyleSheet, Dimensions } from "react-native";
import { Image } from "expo-image";
import { Colors } from "../../constants/colors";
import { formatCurrency } from "../../utils/formatCurrency";
import { calcCardQuantity } from "../../utils/calculations";
import type { CardWithHoldings } from "../../types";

const SCREEN_WIDTH = Dimensions.get("window").width;
const ITEM_WIDTH = (SCREEN_WIDTH - 12 * 3) / 2;

interface Props {
  card: CardWithHoldings;
  onPress: () => void;
}

export default function CardGridItem({ card, onPress }: Props) {
  const qty = calcCardQuantity(card);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {card.imageUrl ? (
        <Image
          source={{ uri: card.imageUrl }}
          style={styles.image}
          contentFit="contain"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.emoji}>🃏</Text>
        </View>
      )}
      <Text style={styles.name} numberOfLines={2}>
        {card.name}
      </Text>
      <Text style={styles.sub} numberOfLines={1}>
        {card.rarity || "—"} / {qty}枚
      </Text>
      {card.latestPrice !== null ? (
        <Text style={styles.price}>{formatCurrency(card.latestPrice)}</Text>
      ) : (
        <Text style={styles.noPrice}>価格未設定</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: ITEM_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    margin: 6,
  },
  image: {
    width: "100%",
    aspectRatio: 0.72,
    borderRadius: 6,
    marginBottom: 8,
  },
  imagePlaceholder: {
    width: "100%",
    aspectRatio: 0.72,
    backgroundColor: Colors.secondaryLight,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  emoji: { fontSize: 40 },
  name: { fontSize: 14, fontWeight: "bold", color: Colors.text },
  sub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  price: { fontSize: 14, fontWeight: "bold", color: Colors.primary, marginTop: 4 },
  noPrice: { fontSize: 12, color: Colors.warning, marginTop: 4 },
});
