import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface HeaderProps {
  title: string;
  subtitle?: string;
  primaryColor: string;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  avatarText: string;
  userName: string;
  notificationCount?: number;
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  primaryColor,
  onNotificationPress,
  onProfilePress,
  avatarText,
  userName,
  notificationCount = 0,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { borderBottomColor: primaryColor, paddingTop: insets.top + 14 }]}>
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <View style={styles.right}>
        <TouchableOpacity style={styles.notifBtn} onPress={onNotificationPress}>
          <MaterialCommunityIcons name="bell-outline" size={24} color="#FFFFFF" />
          {notificationCount > 0 && (
            <View style={[styles.badge, { backgroundColor: primaryColor }]}>
              <Text style={styles.badgeText}>{notificationCount}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.avatar, { borderColor: primaryColor }]}
          onPress={onProfilePress}
        >
          <Text style={styles.avatarText}>{avatarText}</Text>
        </TouchableOpacity>
        <Text style={styles.userName}>{userName}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    borderBottomWidth: 1.5,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  left: { flex: 1 },
  title: { fontSize: 18, fontWeight: "bold", color: "#FFFFFF" },
  subtitle: { fontSize: 12, color: "#A0A0A0", marginTop: 2 },
  right: { flexDirection: "row", alignItems: "center" },
  notifBtn: { marginRight: 12, position: "relative" },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 10, color: "#FFFFFF", fontWeight: "bold" },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1.5,
  },
  avatarText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
  userName: { fontSize: 14, color: "#FFFFFF", fontWeight: "500" },
});

export default Header;