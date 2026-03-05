import React, { useCallback } from "react";
import { View, FlatList, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { CardsStackParamList, CardWithHoldings } from "../types";
import { useCardStore } from "../stores/useCardStore";
import { usePriceStore } from "../stores/usePriceStore";
import { Colors } from "../constants/colors";
import CardListItem from "../components/card/CardListItem";
import CardGridItem from "../components/card/CardGridItem";
import CardSearchBar from "../components/card/CardSearchBar";
import EmptyState from "../components/ui/EmptyState";

type Props = NativeStackScreenProps<CardsStackParamList, "CardList">;

export default function CardListScreen({ navigation }: Props) {
  const loadCards = useCardStore((s) => s.loadCards);
  const loadLatestPrices = usePriceStore((s) => s.loadLatestPrices);
  const latestPrices = usePriceStore((s) => s.latestPrices);
  const searchQuery = useCardStore((s) => s.searchQuery);
  const setSearchQuery = useCardStore((s) => s.setSearchQuery);
  const viewMode = useCardStore((s) => s.viewMode);
  const toggleViewMode = useCardStore((s) => s.toggleViewMode);
  const getFilteredCards = useCardStore((s) => s.getFilteredCards);

  useFocusEffect(
    useCallback(() => {
      loadCards();
      loadLatestPrices();
    }, [])
  );

  // Merge latest prices into cards
  const filteredCards = getFilteredCards().map((c) => ({
    ...c,
    latestPrice: latestPrices[c.id] ?? c.latestPrice,
  }));

  const handleCardPress = (card: CardWithHoldings) => {
    navigation.navigate("CardDetail", { cardId: card.id });
  };

  return (
    <View style={styles.container}>
      <CardSearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        viewMode={viewMode}
        onToggleView={toggleViewMode}
      />

      {filteredCards.length === 0 ? (
        <EmptyState
          title="カードがありません"
          message="右下の + ボタンからカードを追加してください"
        />
      ) : viewMode === "list" ? (
        <FlatList
          key="list"
          data={filteredCards}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CardListItem card={item} onPress={() => handleCardPress(item)} />
          )}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          key="grid"
          data={filteredCards}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <CardGridItem card={item} onPress={() => handleCardPress(item)} />
          )}
          contentContainerStyle={styles.gridContent}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CardForm", { mode: "add" })}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listContent: { paddingBottom: 80 },
  gridContent: { paddingHorizontal: 6, paddingBottom: 80 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: { color: "#fff", fontSize: 28, lineHeight: 30 },
});
