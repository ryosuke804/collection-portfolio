import React from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  viewMode: "list" | "grid";
  onToggleView: () => void;
}

export default function CardSearchBar({
  value,
  onChangeText,
  viewMode,
  onToggleView,
}: Props) {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="カード名・セット名で検索..."
        placeholderTextColor={Colors.textSecondary}
      />
      <TouchableOpacity style={styles.toggle} onPress={onToggleView}>
        <Text style={styles.toggleText}>
          {viewMode === "list" ? "⊞" : "☰"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: Colors.text,
  },
  toggle: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  toggleText: { fontSize: 22 },
});
