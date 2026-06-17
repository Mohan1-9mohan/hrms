import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector, shallowEqual } from "react-redux";
import { HR_THEME } from "../../constants/hrTheme";
import { RootState } from "../../store";
import { setSelectedDate, updateAttendanceStatus } from "../../store/slices/attendanceSlice";
import { AttendanceStatus } from "../../types";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const dates = ["2026-05-25", "2026-05-24", "2026-05-23", "2026-05-22", "2026-05-21"];
const statusCycle: AttendanceStatus[] = ["present", "late", "absent"];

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

const HRAttendanceScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const records = useSelector((state: RootState) => state.attendance?.records ?? [], shallowEqual);
  const selectedDate = useSelector((state: RootState) => state.attendance?.selectedDate ?? "2026-05-25");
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
        colors={["#000a1a", "#000814", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <View style={styles.topBar}>
        <TouchableOpacity 
          onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}
        >
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Attendance</Text>
      </View>

      <View style={{ maxHeight: 56, zIndex: 2 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateRow}>
          {dates.map((d) => (
            <TouchableOpacity
              key={d}
              style={[styles.datePill, selectedDate === d && { backgroundColor: HR_THEME.primary }]}
              onPress={() => dispatch(setSelectedDate(d))}
            >
              <Text style={[styles.dateText, selectedDate === d && styles.dateTextActive]}>{d.slice(5)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryItem}><Text style={[styles.summaryVal, { color: "#00C853" }]}>{present}</Text><Text style={styles.summaryLbl}>Present</Text></View>
        <View style={styles.summaryItem}><Text style={[styles.summaryVal, { color: "#F44336" }]}>{absent}</Text><Text style={styles.summaryLbl}>Absent</Text></View>
        <View style={styles.summaryItem}><Text style={[styles.summaryVal, { color: "#FF6F00" }]}>{late}</Text><Text style={styles.summaryLbl}>Late</Text></View>
      </View>

      <FlatList
        data={dayRecords}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const badge = getBadgeColors(item.status);
          return (
            <TouchableOpacity style={styles.card} onPress={() => toggleStatus(item.id, item.status)}>
              <View>
                <Text style={styles.name}>{item.employeeName}</Text>
                <Text style={styles.time}>{item.checkIn ? `${item.checkIn} - ${item.checkOut}` : "No check-in"}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                <Text style={[styles.badgeText, { color: badge.text }]}>{item.status.toUpperCase()}</Text>
              </View>
            </TouchableOpacity>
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
    backgroundColor: "rgba(3, 67, 168, 0.25)",
    top: -80,
    right: -60,
  },
  orb2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: "rgba(3, 67, 168, 0.15)",
    bottom: 100,
    left: -60,
  },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, paddingTop: 20, zIndex: 2 },
  title: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF", marginLeft: 12 },
  dateRow: { paddingVertical: 8, paddingHorizontal: 12, zIndex: 2 },
  datePill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  dateText: { color: "#A0A0A0", fontWeight: "600", fontSize: 13 },
  dateTextActive: { color: "#FFFFFF" },
  summary: {
    flexDirection: "row",
    margin: 16,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    padding: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
    zIndex: 2,
  },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryVal: { fontSize: 26, fontWeight: "800" },
  summaryLbl: { fontSize: 11, color: "#A0A0A0", fontWeight: "600", marginTop: 2 },
  list: { paddingBottom: 80, zIndex: 2 },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  name: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  time: { fontSize: 12, color: "#A0A0A0", marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: "700" },
});

export default HRAttendanceScreen;
