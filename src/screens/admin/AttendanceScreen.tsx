import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { RootState } from "../../store";
import { setSelectedDate, updateAttendanceStatus } from "../../store/slices/attendanceSlice";
import { AttendanceStatus } from "../../types";

const dates = ["2026-05-25", "2026-05-24", "2026-05-23", "2026-05-22", "2026-05-21"];

const statusCycle: AttendanceStatus[] = ["present", "late", "absent"];

const AttendanceScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const { records, selectedDate } = useSelector((state: RootState) => state.attendance);
  const dayRecords = records.filter((r) => r.date === selectedDate);
  const present = dayRecords.filter((r) => r.status === "present").length;
  const absent = dayRecords.filter((r) => r.status === "absent").length;
  const late = dayRecords.filter((r) => r.status === "late").length;

  const statusColor = (status: AttendanceStatus) => {
    if (status === "present") return ADMIN_THEME.success;
    if (status === "late") return ADMIN_THEME.warning;
    return ADMIN_THEME.danger;
  };

  const toggleStatus = (id: string, current: AttendanceStatus) => {
    const idx = statusCycle.indexOf(current);
    const next = statusCycle[(idx + 1) % statusCycle.length];
    dispatch(updateAttendanceStatus({ id, status: next }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Attendance</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateRow}>
        {dates.map((d) => (
          <TouchableOpacity
            key={d}
            style={[styles.datePill, selectedDate === d && { backgroundColor: ADMIN_THEME.primary }]}
            onPress={() => dispatch(setSelectedDate(d))}
          >
            <Text style={[styles.dateText, selectedDate === d && styles.dateTextActive]}>{d.slice(8)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.summary}>
        <View style={styles.summaryItem}><Text style={styles.summaryVal}>{present}</Text><Text style={styles.summaryLbl}>Present</Text></View>
        <View style={styles.summaryItem}><Text style={styles.summaryVal}>{absent}</Text><Text style={styles.summaryLbl}>Absent</Text></View>
        <View style={styles.summaryItem}><Text style={styles.summaryVal}>{late}</Text><Text style={styles.summaryLbl}>Late</Text></View>
      </View>
      <FlatList
        data={dayRecords}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => toggleStatus(item.id, item.status)}>
            <View>
              <Text style={styles.name}>{item.employeeName}</Text>
              <Text style={styles.time}>{item.checkIn ? `${item.checkIn} - ${item.checkOut}` : "No check-in"}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: statusColor(item.status) + "22" }]}>
              <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>{item.status.toUpperCase()}</Text>
            </View>
          </TouchableOpacity>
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
  dateRow: { paddingVertical: 12, paddingHorizontal: 8, maxHeight: 56 },
  datePill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#FFFFFF", marginHorizontal: 4, borderWidth: 1, borderColor: "#E0E0E0" },
  dateText: { color: "#757575", fontWeight: "600" },
  dateTextActive: { color: "#FFFFFF" },
  summary: { flexDirection: "row", margin: 16, backgroundColor: "#FFFFFF", borderRadius: 8, padding: 12, elevation: 2 },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryVal: { fontSize: 22, fontWeight: "bold", color: "#212121" },
  summaryLbl: { fontSize: 12, color: "#757575" },
  card: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#FFFFFF", marginHorizontal: 16, marginBottom: 8, padding: 12, borderRadius: 8, elevation: 1 },
  name: { fontSize: 14, fontWeight: "600", color: "#212121" },
  time: { fontSize: 12, color: "#757575", marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 11, fontWeight: "700" },
});

export default AttendanceScreen;
