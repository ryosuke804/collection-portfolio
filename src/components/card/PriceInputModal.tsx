import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Colors } from "../../constants/colors";
import Button from "../ui/Button";

interface Props {
  visible: boolean;
  cardName: string;
  onClose: () => void;
  onSubmit: (price: number) => void;
}

export default function PriceInputModal({
  visible,
  cardName,
  onClose,
  onSubmit,
}: Props) {
  const [value, setValue] = useState("");

  const handleSubmit = () => {
    const price = parseInt(value, 10);
    if (isNaN(price) || price < 0) return;
    onSubmit(price);
    setValue("");
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modal} onStartShouldSetResponder={() => true}>
          <Text style={styles.title}>市場価格を入力</Text>
          <Text style={styles.cardName}>{cardName}</Text>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            placeholder="価格 (円)"
            placeholderTextColor={Colors.textSecondary}
            keyboardType="numeric"
            autoFocus
          />
          <View style={styles.buttons}>
            <Button title="保存" onPress={handleSubmit} />
            <Button
              title="キャンセル"
              variant="secondary"
              onPress={onClose}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 32,
  },
  modal: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
  },
  cardName: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    color: Colors.text,
    textAlign: "center",
    marginBottom: 16,
  },
  buttons: {},
});
