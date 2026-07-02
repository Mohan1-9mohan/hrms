import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import AnimatedOrbs from "../../components/AnimatedOrbs";

const ACCENT = "#0343a8";

const HRTimesheetsScreen = () => {
  const navigation = useNavigation<any>();
  const timesheets = useSelector((state: RootState) => state.timesheet?.list ?? []);
  const loading = useSelector((state: RootState) => state.timesheet?.loading ?? false);
  const [selectedWeek, setSelectedWeek] = useState("Week 21");

  const weeks = ["Week 21", "Week 20", "Week 19"];

  const timesheetData = timesheets.filter((ts: any) => (ts.week || "Week 21") === selectedWeek).map((ts: any) => ({
    id: ts.id,
    project: ts.project || "Project Name",
    hours: ts.hours || "8h",
    date: ts.date || "2026-06-13",
    status: ts.status || "pending",
  }));

  const StatCard = ({ label, value, icon }: any) => (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>
        <MaterialCommunityIcons name={icon as any} size={20} color={ACCENT} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#000a1a", "#000814", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrbs color={ACCENT} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={styles.menuBtn}
        >
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Timesheets</Text>
          <Text style={styles.headerSubtitle}>Track your work hours</Text>
        </View>
      </View>

      {loading ? (
        <View style={[styles.centerContainer, { backgroundColor: "transparent" }]}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading timesheets...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Stats Row */}
          <View style={styles.statsRow}>
            <StatCard label="Total Hours" value={`${timesheets.length * 8}h`} icon="clock" />
            <StatCard label="This Week" value="40h" icon="calendar-week" />
            <StatCard label="Pending" value={timesheets.filter((t: any) => t.status === "pending").length} icon="alert-circle" />
          </View>

          {/* Week Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Week</Text>
            <View style={styles.weekSelector}>
              {weeks.map((week) => (
                <TouchableOpacity
                  key={week}
                  style={[styles.weekTab, selectedWeek === week && styles.weekTabActive]}
                  onPress={() => setSelectedWeek(week)}
                >
                  <Text style={[styles.weekTabText, selectedWeek === week && styles.weekTabTextActive]}>
                    {week}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Timesheets List */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Timesheet Entries</Text>
            {timesheetData.length > 0 ? (
              <FlatList
                data={timesheetData}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.entryCard}>
                    <View style={styles.entryLeft}>
                      <View style={styles.entryIconBg}>
                        <MaterialCommunityIcons name="briefcase-outline" size={18} color={ACCENT} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.entryProject}>{item.project}</Text>
                        <Text style={styles.entryDate}>{item.date}</Text>
                      </View>
                    </View>
                    <View style={styles.entryRight}>
                      <Text style={styles.entryHours}>{item.hours}</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          {
                            backgroundColor:
                              item.status === "approved"
                                ? "rgba(0, 200, 83, 0.15)"
                                : "rgba(255, 100, 0, 0.15)",
                            borderColor:
                              item.status === "approved"
                                ? "rgba(0, 200, 83, 0.4)"
                                : "rgba(255, 100, 0, 0.4)",
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: "700",
                            color: item.status === "approved" ? "#00C853" : "#FF6F00",
                          }}
                        >
                          {item.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              />
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="clipboard-list-outline" size={48} color={ACCENT} />
                <Text style={styles.emptyText}>No timesheets found</Text>
              </View>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity style={[styles.submitBtn, { opacity: 0.5 }]} disabled onPress={() => {}}>
            <MaterialCommunityIcons name="check-circle" size={20} color="#FFFFFF" />
            <Text style={styles.submitBtnText}>Submit Timesheet (Coming Soon)</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    zIndex: 2,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 12, color: "#9E9E9E", marginTop: 2 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
    padding: 12,
    alignItems: "center",
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(3,67,168,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statValue: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 2 },
  statLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600", textAlign: "center" },
  section: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 12 },
  weekSelector: { flexDirection: "row", gap: 8 },
  weekTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
  },
  weekTabActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  weekTabText: { fontSize: 12, fontWeight: "600", color: "#9E9E9E" },
  weekTabTextActive: { color: "#FFFFFF" },
  entryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  entryLeft: { flexDirection: "row", alignItems: "center", flex: 1, gap: 10 },
  entryIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(3,67,168,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  entryProject: { fontSize: 14, fontWeight: "600", color: "#FFFFFF", marginBottom: 2 },
  entryDate: { fontSize: 11, color: "#9E9E9E" },
  entryRight: { alignItems: "flex-end", gap: 4 },
  entryHours: { fontSize: 14, fontWeight: "800", color: ACCENT },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: { fontSize: 14, color: "#9E9E9E", marginTop: 12 },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: ACCENT,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
});

export default HRTimesheetsScreen;
