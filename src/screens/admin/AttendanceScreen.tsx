import React from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ScrollView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector, shallowEqual } from "react-redux";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { RootState } from "../../store";
import { setSelectedDate, updateAttendanceStatus } from "../../store/slices/attendanceSlice";
import { AttendanceStatus } from "../../types";

const ACCENT = "#910412";

// Generate last 7 days dynamically (today + previous 6 days)
const getRecentDates = (): string[] => {
  const result: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push(d.toISOString().split("T")[0]);
  }
  return result;
};

const todayDate = new Date().toISOString().split("T")[0];
const statusCycle: AttendanceStatus[] = ["present", "late", "absent"];

const statusColor = (status: AttendanceStatus) => {
  if (status === "present") return "#00C853";
  if (status === "late") return "#FF6F00";
  return "#F44336";
};

const statusIcon = (status: AttendanceStatus) => {
  if (status === "present") return "check-circle";
  if (status === "late") return "clock-alert";
  return "close-circle";
};

const getBadgeColors = (status: AttendanceStatus) => {
  if (status === "present") {
    return {
      bg: "rgba(0, 200, 100, 0.15)",
      border: "rgba(0, 200, 100, 0.4)",
      text: "#00C853",
    };
  }
  if (status === "late") {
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

// Format date as "DD Mon" e.g. "12 Jun"
const formatDateLabel = (dateStr: string) => {
  const d = new Date(dateStr);
  const day = d.getDate().toString().padStart(2, "0");
  const month = d.toLocaleString("en-US", { month: "short" });
  return `${day} ${month}`;
};

const AttendanceScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const records = useSelector((state: RootState) => state.attendance?.records ?? [], shallowEqual);
  const selectedDate = useSelector((state: RootState) => state.attendance?.selectedDate ?? todayDate);
  const dates = getRecentDates();

  const dayRecords = records.filter((r) => r.date === selectedDate);
  const present = dayRecords.filter((r) => r.status === "present").length;
  const absent = dayRecords.filter((r) => r.status === "absent").length;
  const late = dayRecords.filter((r) => r.status === "late").length;

  const toggleStatus = (id: string, current: AttendanceStatus) => {
    const idx = statusCycle.indexOf(current);
    dispatch(updateAttendanceStatus({ id, status: statusCycle[(idx + 1) % statusCycle.length] }));
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#120808", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => { let nav: any = navigation; while (nav) { if (nav.getState?.()?.type === "drawer") { nav.dispatch(DrawerActions.openDrawer()); return; } nav = nav.getParent?.(); } }}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Attendance</Text>
        <MaterialCommunityIcons name="calendar-check" size={22} color={ACCENT} style={{ marginLeft: 8 }} />
      </View>

      {/* Date Selector - dynamic last 7 days */}
      <View style={{ maxHeight: 54, zIndex: 2 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateRow}>
          {dates.map((d) => (
            <TouchableOpacity
              key={d}
              style={[styles.datePill, selectedDate === d && styles.datePillActive]}
              onPress={() => dispatch(setSelectedDate(d))}
            >
              <Text style={[styles.dateText, selectedDate === d && styles.dateTextActive]}>
                {d === todayDate ? "Today" : formatDateLabel(d)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderColor: "rgba(0, 200, 100, 0.4)" }]}>
          <MaterialCommunityIcons name="check-circle" size={24} color="#00C853" />
          <Text style={[styles.summaryVal, { color: "#00C853" }]}>{present}</Text>
          <Text style={styles.summaryLbl}>Present</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: "rgba(255, 50, 50, 0.4)" }]}>
          <MaterialCommunityIcons name="close-circle" size={24} color="#F44336" />
          <Text style={[styles.summaryVal, { color: "#F44336" }]}>{absent}</Text>
          <Text style={styles.summaryLbl}>Absent</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: "rgba(255, 100, 0, 0.4)" }]}>
          <MaterialCommunityIcons name="clock-alert" size={24} color="#FF6F00" />
          <Text style={[styles.summaryVal, { color: "#FF6F00" }]}>{late}</Text>
          <Text style={styles.summaryLbl}>Late</Text>
        </View>
      </View>

      {/* Employee List */}
      <FlatList
        data={dayRecords}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const badgeColors = getBadgeColors(item.status);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => toggleStatus(item.id, item.status)}
            >
              <View style={[styles.avatar, { borderColor: statusColor(item.status) }]}>
                <Text style={styles.avatarText}>
                  {item.employeeName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                </Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{item.employeeName}</Text>
                <Text style={styles.time}>
                  {item.checkIn ? `${item.checkIn} — ${item.checkOut || "Active"}` : "No check-in"}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: badgeColors.bg, borderColor: badgeColors.border }]}>
                <MaterialCommunityIcons
                  name={statusIcon(item.status) as any}
                  size={14}
                  color={badgeColors.text}
                />
                <Text style={[styles.badgeText, { color: badgeColors.text }]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="calendar-blank" size={48} color={ACCENT} />
            <Text style={styles.emptyText}>No records for this date</Text>
          </View>
        }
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
  topBar: {
    flexDirection: "row", alignItems: "center",
    padding: 16, paddingTop: 20, zIndex: 2,
  },
  title: {
    flex: 1,
    fontSize: 20, fontWeight: "800", color: "#FFFFFF", marginLeft: 12,
    textShadowColor: ACCENT, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8,
  },
  dateRow: { paddingVertical: 8, paddingHorizontal: 12, zIndex: 2 },
  datePill: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)", marginHorizontal: 4,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.12)",
  },
  datePillActive: {
    backgroundColor: ACCENT,
    borderColor: "rgba(255,255,255,0.25)",
    shadowColor: ACCENT, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 8,
  },
  dateText: { color: "#A0A0A0", fontWeight: "600", fontSize: 13 },
  dateTextActive: {
    color: "#FFFFFF", fontWeight: "700",
  },
  summaryRow: {
    flexDirection: "row", paddingHorizontal: 12,
    marginVertical: 12, zIndex: 2,
  },
  summaryCard: {
    flex: 1, marginHorizontal: 4, alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", padding: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  summaryVal: {
    fontSize: 26, fontWeight: "800", marginTop: 4,
  },
  summaryLbl: {
    fontSize: 11, color: "#A0A0A0",
    fontWeight: "600", marginTop: 2, letterSpacing: 0.5,
  },
  list: { paddingHorizontal: 12, paddingBottom: 80, zIndex: 2 },
  card: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 20, borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 12, marginBottom: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "rgba(145,4,18,0.2)",
    borderWidth: 2, alignItems: "center", justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#FFFFFF", fontWeight: "800", fontSize: 14,
    textShadowColor: ACCENT, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 6,
  },
  cardInfo: { flex: 1 },
  name: {
    fontSize: 14, fontWeight: "700", color: "#FFFFFF",
    textShadowColor: ACCENT, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 4,
  },
  time: { fontSize: 12, color: "#A0A0A0", marginTop: 2 },
  badge: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: { fontSize: 10, fontWeight: "700", marginLeft: 4 },
  empty: { alignItems: "center", paddingTop: 80 },
  emptyText: { color: "#A0A0A0", fontSize: 14, marginTop: 12 },
});

export default AttendanceScreen;
