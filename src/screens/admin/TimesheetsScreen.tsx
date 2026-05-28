import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockTimesheets } from "../../data/mockData";
import { TimesheetStatus } from "../../types";

const weeks = ["Week 21", "Week 20", "Week 19"];

const TimesheetsScreen = () => {
  const navigation = useNavigation<any>();
  const [week, setWeek] = useState("Week 21");
  const filtered = mockTimesheets.filter((t) => t.week === week);

  const statusColor = (status: TimesheetStatus) => {
    if (status === "approved") return ADMIN_THEME.success;
    if (status === "submitted") return "#1565C0";
    return ADMIN_THEME.warning;
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Timesheets</Text>
      </View>
      <ScrollView horizontal style={styles.weekRow}>
        {weeks.map((w) => (
          <TouchableOpacity key={w} style={[styles.weekPill, week === w && { backgroundColor: ADMIN_THEME.primary }]} onPress={() => setWeek(w)}>
            <Text style={[styles.weekText, week === w && styles.weekTextActive]}>{w}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.employeeName}</Text>
            <Text style={styles.meta}>{item.project} • {item.hours}h • {item.date}</Text>
            <View style={[styles.badge, { backgroundColor: statusColor(item.status) + "22" }]}>
              <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>{item.status}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, backgroundColor: "#FFFFFF" },
  menuBtn: { fontSize: 22, marginRight: 12 },
  title: { fontSize: 20, fontWeight: "bold" },
  weekRow: { padding: 12, maxHeight: 56 },
  weekPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#FFFFFF", marginRight: 8, borderWidth: 1, borderColor: "#E0E0E0" },
  weekText: { color: "#757575", fontWeight: "600" },
  weekTextActive: { color: "#FFFFFF" },
  card: { backgroundColor: "#FFFFFF", marginHorizontal: 16, marginBottom: 8, padding: 14, borderRadius: 8, elevation: 2 },
  name: { fontSize: 15, fontWeight: "bold" },
  meta: { fontSize: 12, color: "#757575", marginTop: 4 },
  badge: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
});

export default TimesheetsScreen;
