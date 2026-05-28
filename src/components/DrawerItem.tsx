import React from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface DrawerItemProps {
  label: string;
  iconName: string;
  isActive?: boolean;
  onPress: () => void;
  activeColor: string;
  activeBg: string;
}

const DrawerItem: React.FC<DrawerItemProps> = ({
  label,
  iconName,
  isActive = false,
  onPress,
  activeColor,
  activeBg,
}) => {
  return (
    <TouchableOpacity
      style={[styles.item, isActive && { backgroundColor: activeBg }]}
      onPress={onPress}
    >
      <MaterialCommunityIcons
        name={iconName as any}
        size={20}
        color={isActive ? activeColor : "#757575"}
      />
      <Text style={[styles.label, isActive && { color: activeColor }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 8,
    marginVertical: 2,
  },
  label: {
    marginLeft: 12,
    fontSize: 14,
    color: "#757575",
    fontWeight: "500",
  },
});

export default DrawerItem;
