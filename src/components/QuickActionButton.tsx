import React from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";

interface QuickActionButtonProps {
  label: string;
  iconName: string;
  iconColor: string;
  iconBg: string;
  onPress: () => void;
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  label,
  iconName,
  iconColor,
  iconBg,
  onPress,
}) => {
  const { resolvedMode } = useTheme();
  const isLight = resolvedMode === "light";

  const labelColor = isLight ? "#1A1A1A" : "#FFFFFF";
  const iconContainerBg = isLight ? "rgba(255,255,255,0.6)" : "rgba(255, 255, 255, 0.05)";

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={[styles.iconContainer, { borderColor: iconColor, backgroundColor: iconContainerBg }]}>
        <MaterialCommunityIcons name={iconName as any} size={24} color={iconColor} />
      </View>
      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: "25%",
    paddingVertical: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  label: {
    fontSize: 11,
    textAlign: "center",
    fontWeight: "500",
  },
});

export default QuickActionButton;