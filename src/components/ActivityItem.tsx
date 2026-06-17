import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface ActivityItemProps {
  message: string;
  time: string;
  status?: "draft" | "approved" | "pending" | "rejected";
}

const ActivityItem: React.FC<ActivityItemProps> = ({ message, time, status }) => {
  const getBadgeColors = () => {
    if (status === "approved") {
      return {
        bg: "rgba(0, 200, 100, 0.15)",
        border: "rgba(0, 200, 100, 0.4)",
        text: "#00C853",
      };
    }
    if (status === "pending" || status === "draft") {
      return {
        bg: "rgba(255, 100, 0, 0.15)",
        border: "rgba(255, 100, 0, 0.4)",
        text: "#FF6F00",
      };
    }
    return {
      bg: "rgba(255, 50, 50, 0.15)",
      border: "rgba(255, 50, 50, 0.4)",
      text: "#F44336",
    };
  };

  const colors = getBadgeColors();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name="clipboard-text-outline" size={20} color="#FFFFFF" />
      </View>
      <View style={styles.content}>
        <Text style={styles.message}>{message}</Text>
        <Text style={styles.time}>{time}</Text>
      </View>
      {status && (
        <View style={[styles.badge, { backgroundColor: colors.bg, borderColor: colors.border }]}>
          <Text style={[styles.badgeText, { color: colors.text }]}>{status}</Text>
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
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.08)",
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: { flex: 1 },
  message: { fontSize: 14, color: "#FFFFFF" },
  time: { fontSize: 12, color: "#A0A0A0", marginTop: 2 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
});

export default ActivityItem;
