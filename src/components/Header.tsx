import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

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
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <View style={styles.right}>
        <TouchableOpacity style={styles.notifBtn} onPress={onNotificationPress}>
          <MaterialCommunityIcons name="bell-outline" size={24} color="#757575" />
          {notificationCount > 0 && (
            <View style={[styles.badge, { backgroundColor: primaryColor }]}>
              <Text style={styles.badgeText}>{notificationCount}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.avatar, { backgroundColor: primaryColor }]}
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
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    elevation: 2,
  },
  left: { flex: 1 },
  title: { fontSize: 18, fontWeight: "bold", color: "#212121" },
  subtitle: { fontSize: 12, color: "#757575", marginTop: 2 },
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
  },
  avatarText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
  userName: { fontSize: 14, color: "#212121", fontWeight: "500" },
});

export default Header;
