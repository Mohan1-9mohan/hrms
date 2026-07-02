import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useTheme } from "../context/ThemeContext";
import { ThemeMode } from "../constants/theme";

type IoniconsName = ComponentProps<typeof Ionicons>["name"];

const OPTIONS: { key: ThemeMode; label: string; icon: IoniconsName }[] = [
  { key: "light", label: "Light", icon: "sunny-outline" },
  { key: "dark", label: "Dark", icon: "moon-outline" },
  { key: "system", label: "System", icon: "phone-portrait-outline" },
];

export default function ThemeSelector() {
  const { mode, setMode, theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
      <Text style={[styles.title, { color: theme.textPrimary }]}>Appearance</Text>
      <View style={styles.row}>
        {OPTIONS.map((opt) => {
          const active = mode === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => setMode(opt.key)}
              style={[
                styles.option,
                {
                  backgroundColor: active ? theme.activeItemBg : "transparent",
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Ionicons
                name={opt.icon}
                size={20}
                color={active ? theme.primary : theme.textSecondary}
              />
              <Text
                style={[
                  styles.optionText,
                  { color: active ? theme.textPrimary : theme.textSecondary },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 16 },
  title: { fontSize: 15, fontWeight: "700", marginBottom: 12 },
  row: { flexDirection: "row", gap: 10 },
  option: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  optionText: { fontSize: 13, fontWeight: "600" },
});