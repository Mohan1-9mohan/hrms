import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface ActivityItemProps {
  message: string;
  time: string;
  status?: "draft" | "approved" | "pending";
}

const ActivityItem: React.FC<ActivityItemProps> = ({ message, time, status }) => {
  const getBadgeColor = () => {
    if (status === "approved") return "#43A047";
    if (status === "pending") return "#FB8C00";
    return "#757575";
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name="clipboard-text-outline" size={20} color="#1565C0" />
      </View>
      <View style={styles.content}>
        <Text style={styles.message}>{message}</Text>
        <Text style={styles.time}>{time}</Text>
      </View>
      {status && (
        <View style={[styles.badge, { backgroundColor: getBadgeColor() }]}>
          <Text style={styles.badgeText}>{status}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: { flex: 1 },
  message: { fontSize: 14, color: "#212121" },
  time: { fontSize: 12, color: "#757575", marginTop: 2 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: { fontSize: 11, color: "#FFFFFF", fontWeight: "600" },
});

export default ActivityItem;
