import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { CardsStackParamList } from "../types";
import type { SnkrdunkSearchResult, SearchCategory } from "../services/snkrdunk";
import {
  searchApparel,
  fetchApparelMeta,
  fetchApparelPrice,
} from "../services/snkrdunk";
import { useSearchCacheStore } from "../stores/useSearchCacheStore";
import { Colors } from "../constants/colors";

type Props = NativeStackScreenProps<CardsStackParamList, "SnkrdunkSearch">;

export default function SnkrdunkSearchScreen({ navigation }: Props) {
  const [category, setCategory] = useState<SearchCategory>("card");
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<SnkrdunkSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [resolving, setResolving] = useState<number | null>(null);

  const getCached = useSearchCacheStore((s) => s.getCached);
  const saveCache = useSearchCacheStore((s) => s.saveCache);

  const handleSearch = useCallback(async () => {
    const trimmed = keyword.trim();
    if (trimmed.length < 2) {
      Alert.alert("検索", "2文字以上入力してください");
      return;
    }

    setSearching(true);
    setResults([]);

    try {
      // Check cache first
      const cacheKey = `${category}:${trimmed}`;
      const cached = getCached(cacheKey);
      if (cached.length > 0) {
        setResults(cached);
        setSearching(false);
        return;
      }

      const items = await searchApparel(trimmed, category);
      setResults(items);

      // Save to cache
      if (items.length > 0) {
        saveCache(cacheKey, items);
      }
    } catch {
      Alert.alert("エラー", "検索に失敗しました。もう一度お試しください。");
    }
    setSearching(false);
  }, [keyword, category, getCached, saveCache]);

  const handleSelect = useCallback(
    async (item: SnkrdunkSearchResult) => {
      setResolving(item.id);
      try {
        // Fetch full metadata + price
        const defaultCondition = category === "box" ? "shrink_yes" : "A";
        const [meta, priceResult] = await Promise.all([
          fetchApparelMeta(item.id),
          fetchApparelPrice(item.id, defaultCondition),
        ]);

        // Navigate back to CardForm with the selected data
        // We use navigation params via a shared event/state approach
        // Since React Navigation doesn't support returning data directly,
        // we'll use the route params approach by going back and passing via a global store
        const { useCardFormStore } = await import("../stores/useCardFormStore");
        useCardFormStore.getState().setSelectedProduct({
          snkrdunkId: String(item.id),
          name: meta?.title || item.title,
          setName: meta?.setName || "",
          cardNumber: meta?.cardNumber || "",
          imageUrl: meta?.imageUrl || item.imageUrl,
          category,
        });

        navigation.goBack();
      } catch {
        Alert.alert("エラー", "商品情報の取得に失敗しました。");
      } finally {
        setResolving(null);
      }
    },
    [navigation, category]
  );

  const renderItem = useCallback(
    ({ item }: { item: SnkrdunkSearchResult }) => {
      const isLoading = resolving === item.id;
      return (
        <TouchableOpacity
          style={styles.card}
          onPress={() => handleSelect(item)}
          disabled={resolving !== null}
          activeOpacity={0.7}
        >
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.cardImage}
              contentFit="contain"
            />
          ) : (
            <View style={[styles.cardImage, styles.noImage]}>
              <Text style={styles.noImageText}>No Image</Text>
            </View>
          )}
          <Text style={styles.cardTitle} numberOfLines={3}>
            {item.title}
          </Text>
          {isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="small" color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      );
    },
    [resolving, handleSelect]
  );

  return (
    <View style={styles.container}>
      {/* Category tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, category === "card" && styles.tabActive]}
          onPress={() => setCategory("card")}
        >
          <Text
            style={[
              styles.tabText,
              category === "card" && styles.tabTextActive,
            ]}
          >
            カード
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, category === "box" && styles.tabActive]}
          onPress={() => setCategory("box")}
        >
          <Text
            style={[
              styles.tabText,
              category === "box" && styles.tabTextActive,
            ]}
          >
            ボックス
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          value={keyword}
          onChangeText={setKeyword}
          placeholder={
            category === "card"
              ? "カード名を入力 (例: リザードン SAR)"
              : "ボックス名を入力 (例: 黒炎の支配者)"
          }
          placeholderTextColor={Colors.textSecondary}
          returnKeyType="search"
          onSubmitEditing={handleSearch}
          autoFocus
        />
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          disabled={searching}
        >
          <Text style={styles.searchButtonText}>
            {searching ? "..." : "検索"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {searching ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.centerText}>検索中...</Text>
        </View>
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
        />
      ) : keyword.trim().length > 0 && !searching ? (
        <View style={styles.center}>
          <Text style={styles.centerText}>
            検索結果がありません。{"\n"}別のキーワードをお試しください。
          </Text>
        </View>
      ) : (
        <View style={styles.center}>
          <Text style={styles.centerText}>
            カード名またはボックス名を入力して{"\n"}検索してください
          </Text>
        </View>
      )}
    </View>
  );
}

const CARD_GAP = 8;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingTop: 12,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  tabTextActive: {
    color: "#fff",
  },
  searchBar: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingTop: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: Colors.text,
  },
  searchButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  listContent: {
    padding: 12,
  },
  row: {
    gap: CARD_GAP,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 8,
    marginBottom: CARD_GAP,
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    aspectRatio: 0.72,
    borderRadius: 8,
  },
  noImage: {
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  noImageText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 16,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  centerText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 12,
  },
});
