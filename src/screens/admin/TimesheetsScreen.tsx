import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useSelector, shallowEqual } from "react-redux";
import { RootState } from "../../store";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { TimesheetStatus } from "../../types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const weeks = ["Week 21", "Week 20", "Week 19"];

const TimesheetsScreen = () => {
  const navigation = useNavigation<any>();
  const [week, setWeek] = useState("Week 21");
  const timesheets = useSelector((state: RootState) => state.timesheets?.list ?? [], shallowEqual);
  const filtered = timesheets.filter((t) => t.week === week);

  const getBadgeColors = (status: TimesheetStatus) => {
    if (status === "approved") {
      return {
        bg: "rgba(0, 200, 100, 0.15)",
        border: "rgba(0, 200, 100, 0.4)",
        text: "#00C853",
      };
    }
    if (status === "submitted") {
      return {
        bg: "rgba(21, 101, 192, 0.15)",
        border: "rgba(21, 101, 192, 0.4)",
        text: "#1565C0",
      };
    }
    return {
      bg: "rgba(255, 100, 0, 0.15)",
      border: "rgba(255, 100, 0, 0.4)",
      text: "#FF6F00",
    };
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#120808", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Timesheets</Text>
      </View>

      <View style={{ maxHeight: 56, zIndex: 2 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekRow}>
          {weeks.map((w) => (
            <TouchableOpacity key={w} style={[styles.weekPill, week === w && { backgroundColor: ADMIN_THEME.primary }]} onPress={() => setWeek(w)}>
              <Text style={[styles.weekText, week === w && styles.weekTextActive]}>{w}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const badge = getBadgeColors(item.status);
          return (
            <View style={styles.card}>
              <Text style={styles.name}>{item.employeeName}</Text>
              <Text style={styles.meta}>{item.project} â€¢ {item.hours}h â€¢ {item.date}</Text>
              <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                <Text style={[styles.badgeText, { color: badge.text }]}>{item.status}</Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0D0D" },
  orb1: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 999,
    backgroundColor: "rgba(145, 4, 18, 0.25)",
    top: -80,
    right: -60,
  },
  orb2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: "rgba(145, 4, 18, 0.15)",
    bottom: 100,
    left: -60,
  },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, paddingTop: 20, zIndex: 2 },
  title: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF", marginLeft: 12 },
  weekRow: { padding: 12, zIndex: 2 },
  weekPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  weekText: { color: "#A0A0A0", fontWeight: "600" },
  weekTextActive: { color: "#FFFFFF" },
  list: { paddingBottom: 80, zIndex: 2 },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  name: { fontSize: 15, fontWeight: "bold", color: "#FFFFFF" },
  meta: { fontSize: 12, color: "#A0A0A0", marginTop: 4 },
  badge: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
});

export default TimesheetsScreen;


