import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Colors } from "../../constants/colors";
import { RARITY_LABELS } from "../../constants/rarity";
import { formatCurrency, formatCurrencyWithSign } from "../../utils/formatCurrency";
import {
  calcCardCost,
  calcCardPnL,
  calcCardPnLQuantity,
  calcCardQuantity,
} from "../../utils/calculations";
import type { CardWithHoldings } from "../../types";

interface Props {
  card: CardWithHoldings;
  onPress: () => void;
}

export default function CardListItem({ card, onPress }: Props) {
  const qty = calcCardQuantity(card);
  const cost = calcCardCost(card);
  const pnlQty = calcCardPnLQuantity(card);
  const pnl = card.latestPrice !== null ? calcCardPnL(card) : null;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {card.imageUrl ? (
        <Image
          source={{ uri: card.imageUrl }}
          style={styles.thumbnail}
          contentFit="contain"
        />
      ) : (
        <View style={styles.thumbnailPlaceholder}>
          <Text style={styles.emoji}>🃏</Text>
        </View>
      )}
      <View style={styles.left}>
        <Text style={styles.name} numberOfLines={1}>
          {card.name}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {card.setName ? `${card.setName} ` : ""}
          {card.cardNumber ? `#${card.cardNumber} ` : ""}
          {card.rarity ? RARITY_LABELS[card.rarity] ?? card.rarity : ""}
        </Text>
        <Text style={styles.qty}>{qty}枚</Text>
      </View>
      <View style={styles.right}>
        {card.latestPrice !== null ? (
          <>
            <Text style={styles.price}>{formatCurrency(card.latestPrice)}</Text>
            {pnlQty === 0 ? (
              <Text style={[styles.pnl, styles.na]}>-</Text>
            ) : (
              <Text
                style={[
                  styles.pnl,
                  { color: pnl! >= 0 ? Colors.gain : Colors.loss },
                ]}
              >
                {formatCurrencyWithSign(pnl!)}
              </Text>
            )}
          </>
        ) : (
          <>
            <Text style={styles.cost}>取得: {formatCurrency(cost)}</Text>
            <Text style={styles.noPrice}>価格未設定</Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: 10,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  thumbnail: {
    width: 44,
    height: 62,
    borderRadius: 4,
    marginRight: 10,
  },
  thumbnailPlaceholder: {
    width: 44,
    height: 62,
    borderRadius: 4,
    marginRight: 10,
    backgroundColor: Colors.secondaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  emoji: { fontSize: 20 },
  left: { flex: 1, marginRight: 12 },
  name: { fontSize: 15, fontWeight: "bold", color: Colors.text },
  sub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  qty: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  right: { alignItems: "flex-end" },
  price: { fontSize: 16, fontWeight: "bold", color: Colors.text },
  pnl: { fontSize: 13, marginTop: 2 },
  na: { color: Colors.textSecondary },
  cost: { fontSize: 13, color: Colors.textSecondary },
  noPrice: { fontSize: 12, color: Colors.warning, marginTop: 2 },
});
