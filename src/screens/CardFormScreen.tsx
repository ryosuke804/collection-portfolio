import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Image } from "expo-image";
import DateTimePicker from "@react-native-community/datetimepicker";
import Slider from "@react-native-community/slider";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { CardsStackParamList } from "../types";
import type { SearchCategory } from "../services/snkrdunk";
import { useCardStore } from "../stores/useCardStore";
import { useCardFormStore } from "../stores/useCardFormStore";
import { Colors } from "../constants/colors";
import { CONDITION_OPTIONS, BOX_CONDITION_OPTIONS } from "../constants/condition";
import { RARITY_OPTIONS } from "../constants/rarity";
import { toISODateString } from "../utils/formatDate";
import { generateId } from "../utils/uuid";
import FormField from "../components/ui/FormField";
import PickerField from "../components/ui/PickerField";
import Button from "../components/ui/Button";

type Props = NativeStackScreenProps<CardsStackParamList, "CardForm">;

const PRICE_MAX = 500000;
const PRICE_STEP = 100;
const RARITY_VALUES: readonly string[] = RARITY_OPTIONS.map((r) => r.value);

function formatYen(value: number): string {
  return `¥${value.toLocaleString()}`;
}

function extractRarity(title: string): string {
  const words = title.trim().split(/\s+/);
  for (let i = words.length - 1; i >= 0; i--) {
    const upper = words[i].toUpperCase();
    if (RARITY_VALUES.includes(upper)) return upper;
  }
  return "";
}

export default function CardFormScreen({ route, navigation }: Props) {
  const isEdit = route.params.mode === "edit";

  const cards = useCardStore((s) => s.cards);
  const addCard = useCardStore((s) => s.addCard);
  const updateCard = useCardStore((s) => s.updateCard);

  const selectedProduct = useCardFormStore((s) => s.selectedProduct);
  const clearSelectedProduct = useCardFormStore((s) => s.clearSelectedProduct);

  const [pendingCardId] = useState(() => generateId());

  const [category, setCategory] = useState<SearchCategory>("card");
  const [productSelected, setProductSelected] = useState(false);

  const [name, setName] = useState("");
  const [setNameValue, setSetNameValue] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [rarity, setRarity] = useState("");
  const [condition, setCondition] = useState("A");

  const [purchasePrice, setPurchasePrice] = useState(0);
  const [priceText, setPriceText] = useState("");
  const [selfPulled, setSelfPulled] = useState(false);

  const [purchaseDate, setPurchaseDate] = useState(new Date());
  const [purchaseDateUnknown, setPurchaseDateUnknown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(Platform.OS === "ios");

  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");

  const [snkrdunkId, setSnkrdunkId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const isBox = category === "box";

  useEffect(() => {
    if (!isEdit) return;

    setProductSelected(true);
    const params = route.params;
    if (params.mode !== "edit") return;

    const card = cards.find((c) => c.id === params.cardId);
    if (!card) return;

    setName(card.name);
    setSetNameValue(card.setName);
    setCardNumber(card.cardNumber);
    setRarity(card.rarity);
    setSnkrdunkId(card.snkrdunkId);
    setImageUrl(card.imageUrl);

    const holding = card.holdings.find((h) => h.id === params.holdingId);
    if (!holding) return;

    setCondition(holding.condition);
    setPurchasePrice(holding.purchasePrice);
    setPriceText(String(holding.purchasePrice));
    setSelfPulled(holding.selfPulled ?? false);
    setQuantity(String(holding.quantity));
    setNote(holding.note ?? "");

    if (holding.purchaseDate === "unknown") {
      setPurchaseDateUnknown(true);
      setPurchaseDate(new Date());
    } else {
      setPurchaseDateUnknown(false);
      setPurchaseDate(new Date(holding.purchaseDate));
    }

    if (holding.condition === "shrink_yes" || holding.condition === "shrink_no") {
      setCategory("box");
    }
  }, [isEdit, route.params, cards]);

  useEffect(() => {
    if (!selectedProduct) return;

    setProductSelected(true);
    setCategory(selectedProduct.category);
    setName(selectedProduct.name);
    setSnkrdunkId(selectedProduct.snkrdunkId);
    if (selectedProduct.imageUrl) setImageUrl(selectedProduct.imageUrl);
    if (selectedProduct.setName) setSetNameValue(selectedProduct.setName);
    if (selectedProduct.cardNumber) setCardNumber(selectedProduct.cardNumber);

    const detected = extractRarity(selectedProduct.name);
    if (detected) setRarity(detected);

    if (selectedProduct.category === "box") {
      setCondition("shrink_yes");
    }

    clearSelectedProduct();
  }, [selectedProduct, clearSelectedProduct]);

  const handlePriceTextChange = (text: string) => {
    setPriceText(text);
    const val = parseInt(text, 10);
    if (!isNaN(val) && val >= 0) {
      setPurchasePrice(Math.min(val, PRICE_MAX));
    }
  };

  const handleSliderChange = (value: number) => {
    const rounded = Math.round(value / PRICE_STEP) * PRICE_STEP;
    setPurchasePrice(rounded);
    setPriceText(String(rounded));
  };

  const handleSelfPulledChange = (value: boolean) => {
    setSelfPulled(value);
    if (value) {
      setPurchasePrice(0);
      setPriceText("");
    }
  };

  const handleUnknownDateChange = (value: boolean) => {
    setPurchaseDateUnknown(value);
    if (value) setShowDatePicker(false);
  };

  const handleDateChange = (_: unknown, date?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (date) {
      setPurchaseDate(date);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("エラー", "カード名を入力してください");
      return;
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1) {
      Alert.alert("エラー", "数量は1以上で入力してください");
      return;
    }

    const dateStr = purchaseDateUnknown ? "unknown" : toISODateString(purchaseDate);

    const cardPayload = {
      name: name.trim(),
      setName: isBox ? "" : setNameValue.trim(),
      cardNumber: isBox ? "" : cardNumber.trim(),
      rarity: isBox ? "" : rarity,
      imageUrl,
      snkrdunkId,
    };

    const holdingPayload = {
      condition,
      purchasePrice,
      selfPulled,
      purchaseDate: dateStr,
      quantity: qty,
      note: note.trim(),
    };

    if (route.params.mode === "edit") {
      await updateCard(route.params.cardId, cardPayload, route.params.holdingId, holdingPayload);
    } else {
      await addCard(cardPayload, holdingPayload, pendingCardId);
    }

    navigation.goBack();
  };

  if (!productSelected && !isEdit) {
    return (
      <View style={styles.searchFirst}>
        <Text style={styles.searchFirstTitle}>先にカードを選択</Text>
        <Text style={styles.searchFirstSub}>検索して紐付けるか、手入力で登録できます</Text>
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => navigation.navigate("SnkrdunkSearch")}
        >
          <Text style={styles.searchButtonText}>検索する</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.manualLink} onPress={() => setProductSelected(true)}>
          <Text style={styles.manualLinkText}>手入力で登録する</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {snkrdunkId && (
          <View style={styles.linkedPreview}>
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.previewImage} contentFit="contain" />
            ) : null}
            <Text style={styles.linkedBadge}>連携済み</Text>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => navigation.navigate("SnkrdunkSearch")}
            >
              <Text style={styles.changeButtonText}>検索を変更</Text>
            </TouchableOpacity>
          </View>
        )}

        {!snkrdunkId && (
          <TouchableOpacity
            style={styles.searchButtonSmall}
            onPress={() => navigation.navigate("SnkrdunkSearch")}
          >
            <Text style={styles.searchButtonSmallText}>検索して連携する</Text>
          </TouchableOpacity>
        )}

        <FormField
          label={isBox ? "ボックス名 *" : "カード名 *"}
          value={name}
          onChangeText={setName}
          placeholder={isBox ? "例: バトルパートナーズ BOX" : "例: リザードンex SAR"}
        />

        {!isBox && (
          <>
            <FormField
              label="ボックス/シリーズ"
              value={setNameValue}
              onChangeText={setSetNameValue}
              placeholder="例: バトルパートナーズ"
            />
            <FormField
              label="カード番号"
              value={cardNumber}
              onChangeText={setCardNumber}
              placeholder="例: SV2a 201/165"
            />
            <PickerField
              label="レアリティ"
              value={rarity}
              options={RARITY_OPTIONS}
              onSelect={setRarity}
            />
          </>
        )}

        {isBox ? (
          <PickerField
            label="状態"
            value={condition}
            options={BOX_CONDITION_OPTIONS}
            onSelect={setCondition}
          />
        ) : (
          <PickerField
            label="状態"
            value={condition}
            options={CONDITION_OPTIONS}
            onSelect={setCondition}
          />
        )}

        <View style={styles.fieldContainer}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>自引き</Text>
            <Switch
              value={selfPulled}
              onValueChange={handleSelfPulledChange}
              trackColor={{ false: Colors.border, true: Colors.primary }}
            />
          </View>
          {selfPulled && (
            <Text style={styles.hintText}>自引きは購入価格入力なし、損益集計の対象外です。</Text>
          )}
        </View>

        {!selfPulled && (
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>購入価格 *</Text>
            <Text style={styles.priceDisplay}>{formatYen(purchasePrice)}</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={PRICE_MAX}
              step={PRICE_STEP}
              value={purchasePrice}
              onValueChange={handleSliderChange}
              minimumTrackTintColor={Colors.primary}
              maximumTrackTintColor={Colors.border}
              thumbTintColor={Colors.primary}
            />
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>¥0</Text>
              <Text style={styles.sliderLabel}>¥{(PRICE_MAX / 10000).toFixed(0)}万</Text>
            </View>
            <TextInput
              style={styles.priceInput}
              value={priceText}
              onChangeText={handlePriceTextChange}
              placeholder="整数で入力"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="numeric"
            />
          </View>
        )}

        <View style={styles.fieldContainer}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>購入日</Text>
            <View style={styles.unknownDateRow}>
              <Text style={styles.unknownDateLabel}>不明</Text>
              <Switch
                value={purchaseDateUnknown}
                onValueChange={handleUnknownDateChange}
                trackColor={{ false: Colors.border, true: Colors.primary }}
              />
            </View>
          </View>

          {!purchaseDateUnknown && Platform.OS === "android" && (
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateButtonText}>{toISODateString(purchaseDate)}</Text>
            </TouchableOpacity>
          )}

          {!purchaseDateUnknown && showDatePicker && (
            <DateTimePicker
              value={purchaseDate}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={handleDateChange}
              locale="ja"
              maximumDate={new Date()}
              style={Platform.OS === "ios" ? styles.datePicker : undefined}
            />
          )}
        </View>

        <FormField
          label="数量"
          value={quantity}
          onChangeText={setQuantity}
          placeholder="1"
          keyboardType="numeric"
        />

        <FormField
          label="メモ"
          value={note}
          onChangeText={setNote}
          placeholder="任意"
          multiline
        />

        <View style={styles.buttons}>
          <Button title={isEdit ? "更新する" : "登録する"} onPress={handleSave} />
          <Button
            title="キャンセル"
            variant="secondary"
            onPress={() => navigation.goBack()}
            style={{ marginTop: 12 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 40 },

  searchFirst: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  searchFirstTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 8,
  },
  searchFirstSub: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },
  searchButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: "center",
  },
  searchButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
  },
  manualLink: {
    marginTop: 24,
    padding: 8,
  },
  manualLinkText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textDecorationLine: "underline",
  },

  linkedPreview: {
    alignItems: "center",
    marginBottom: 16,
    padding: 12,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewImage: {
    width: 100,
    height: 140,
    borderRadius: 8,
  },
  linkedBadge: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: "bold",
    marginTop: 8,
  },
  changeButton: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  changeButtonText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "600",
  },

  searchButtonSmall: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginBottom: 20,
  },
  searchButtonSmallText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },

  fieldContainer: { marginBottom: 16 },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hintText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  unknownDateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  unknownDateLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 6,
  },

  priceDisplay: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 4,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  sliderLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  priceInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: Colors.text,
    textAlign: "center",
  },

  dateButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
  },
  dateButtonText: {
    fontSize: 16,
    color: Colors.text,
  },
  datePicker: {
    height: 150,
  },

  buttons: { marginTop: 8 },
});
