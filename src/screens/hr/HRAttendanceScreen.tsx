import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector, shallowEqual } from "react-redux";
import { useTheme } from "../../context/ThemeContext";
import { RootState } from "../../store";
import { setSelectedDate, updateAttendanceStatus } from "../../store/slices/attendanceSlice";
import { AttendanceStatus } from "../../types";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import * as api from "../../services/api";
import { AttendanceCalendarResponse } from "../../services/api";

const HR_ACCENT = "#0343a8";

const statusCycle: AttendanceStatus[] = ["present", "late", "absent"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

interface DayCell {
  dateStr: string;
  day: number;
  inCurrentMonth: boolean;
}

const buildMonthGrid = (month: number, year: number): DayCell[] => {
  const firstOfMonth = new Date(year, month - 1, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysInPrevMonth = new Date(year, month - 1, 0).getDate();

  const cells: DayCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const m = month - 1 < 1 ? 12 : month - 1;
    const y = month - 1 < 1 ? year - 1 : year;
    cells.push({ dateStr: `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`, day, inCurrentMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ dateStr: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`, day, inCurrentMonth: true });
  }

  while (cells.length % 7 !== 0) {
    const day = cells.length - (startOffset + daysInMonth) + 1;
    const m = month + 1 > 12 ? 1 : month + 1;
    const y = month + 1 > 12 ? year + 1 : year;
    cells.push({ dateStr: `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`, day, inCurrentMonth: false });
  }

  return cells;
};

const HRAttendanceScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const { resolvedMode } = useTheme();
  const isLight = resolvedMode === "light";

  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const records = useSelector((state: RootState) => state.attendance?.records ?? [], shallowEqual);
  const selectedDate = useSelector((state: RootState) => state.attendance?.selectedDate ?? "2026-05-25");
  const usingFallback = useSelector((state: RootState) => state.attendance?.usingFallback ?? false);

  const todayObj = new Date();
  const [calMonth, setCalMonth] = useState(todayObj.getMonth() + 1);
  const [calYear, setCalYear] = useState(todayObj.getFullYear());
  const [calData, setCalData] = useState<AttendanceCalendarResponse | null>(null);
  const [calLoading, setCalLoading] = useState(false);

  const C = {
    pageBg: isLight ? "#F5F5F7" : "#0D0D0D",
    gradient: isLight
      ? (["#EAF1FB", "#F0F5FC", "#F5F5F7"] as const)
      : (["#000a1a", "#000814", "#0D0D0D"] as const),
    iconOnGradient: isLight ? "#1A1A1A" : "#FFFFFF",
    title: isLight ? "#1A1A1A" : "#FFFFFF",
    cardBg: isLight ? "rgb(170, 200, 243)" : "rgba(255, 255, 255, 0.05)",
    cardBorder: isLight ? "rgba(0,0,0,0.10)" : "rgba(255, 255, 255, 0.12)",
    navBtnBg: isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)",
    navBtnIcon: isLight ? "#1A1A1A" : "#FFFFFF",
    calMonthLabel: isLight ? "#1A1A1A" : "#FFFFFF",
    calScopeNote: isLight ? "#5A5A5A" : "#7A7A7A",
    weekdayLabel: isLight ? "#5A5A5A" : "#9E9E9E",
    dayCellText: isLight ? "#1A1A1A" : "#FFFFFF",
    dayCellTextMuted: isLight ? "#B0B0B0" : "#4A4A4A",
    dayCellTodayBorder: isLight ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.4)",
    legendBorderTop: isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)",
    legendText: isLight ? "#5A5A5A" : "#9E9E9E",
    summaryLbl: isLight ? "#5A5A5A" : "#A0A0A0",
    sectionLabel: isLight ? "#5A5A5A" : "#9E9E9E",
    name: isLight ? "#1A1A1A" : "#FFFFFF",
    time: isLight ? "#5A5A5A" : "#A0A0A0",
    shadowColor: isLight ? "#8FAFD8" : "#000000",
  };

  const dayRecords = records.filter((r) => r.date === selectedDate);
  const present = dayRecords.filter((r) => r.status === "present").length;
  const absent = dayRecords.filter((r) => r.status === "absent").length;
  const late = dayRecords.filter((r) => r.status === "late").length;

  const loadCalendar = useCallback(async () => {
    if (!email) return;
    setCalLoading(true);
    try {
      const data = await api.getAttendanceCalendar(email, calMonth, calYear);
      setCalData(data);
    } catch (e) {
      setCalData(null);
    } finally {
      setCalLoading(false);
    }
  }, [email, calMonth, calYear]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  const goPrevMonth = () => {
    if (calMonth === 1) { setCalMonth(12); setCalYear((y) => y - 1); } else { setCalMonth((m) => m - 1); }
  };
  const goNextMonth = () => {
    if (calMonth === 12) { setCalMonth(1); setCalYear((y) => y + 1); } else { setCalMonth((m) => m + 1); }
  };

  const toggleStatus = (id: string, current: AttendanceStatus) => {
    const idx = statusCycle.indexOf(current);
    dispatch(updateAttendanceStatus({ id, status: statusCycle[(idx + 1) % statusCycle.length] }));
  };

  const presentDates = new Set((calData?.attendance ?? []).map((a) => a.date));
  const holidayDates = new Set((calData?.holidays ?? []).map((h) => h.date));
  const leaveDateSet = new Set<string>();
  (calData?.leaves ?? []).forEach((lv) => {
    const start = new Date(lv.start_date);
    const end = new Date(lv.end_date);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      leaveDateSet.add(d.toISOString().split("T")[0]);
    }
  });

  const grid = buildMonthGrid(calMonth, calYear);
  const weeks: DayCell[][] = [];
  for (let i = 0; i < grid.length; i += 7) weeks.push(grid.slice(i, i + 7));

  const todayStr = todayObj.toISOString().split("T")[0];

  const getCellStyle = (cell: DayCell) => {
    if (holidayDates.has(cell.dateStr)) return { bg: "rgba(3,67,168,0.18)", border: "rgba(3,67,168,0.45)" };
    if (leaveDateSet.has(cell.dateStr)) return { bg: "rgba(250,199,117,0.16)", border: "rgba(250,199,117,0.4)" };
    if (presentDates.has(cell.dateStr)) return { bg: "rgba(0,200,100,0.14)", border: "rgba(0,200,100,0.35)" };
    return null;
  };

  return (
    <View style={[styles.container, { backgroundColor: C.pageBg }]}>
      <LinearGradient
        colors={C.gradient}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}
        >
          <MaterialCommunityIcons name="menu" size={26} color={C.iconOnGradient} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: C.title }]}>Attendance</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{ zIndex: 2 }}>
        <View style={[styles.calendarCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
          <View style={styles.calHeader}>
            <TouchableOpacity onPress={goPrevMonth} style={[styles.calNavBtn, { backgroundColor: C.navBtnBg }]}>
              <MaterialCommunityIcons name="chevron-left" size={22} color={C.navBtnIcon} />
            </TouchableOpacity>
            <Text style={[styles.calMonthLabel, { color: C.calMonthLabel }]}>{MONTH_NAMES[calMonth - 1]} {calYear}</Text>
            <TouchableOpacity onPress={goNextMonth} style={[styles.calNavBtn, { backgroundColor: C.navBtnBg }]}>
              <MaterialCommunityIcons name="chevron-right" size={22} color={C.navBtnIcon} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.calScopeNote, { color: C.calScopeNote }]}>Showing {email || "your"} attendance, leave & holidays</Text>

          {calLoading ? (
            <View style={{ paddingVertical: 24, alignItems: "center" }}>
              <ActivityIndicator color={HR_ACCENT} />
            </View>
          ) : (
            <>
              <View style={styles.weekdayRow}>
                {WEEKDAY_LABELS.map((w) => (
                  <Text key={w} style={[styles.weekdayLabel, { color: C.weekdayLabel }]}>{w}</Text>
                ))}
              </View>

              {weeks.map((week, wi) => (
                <View key={wi} style={styles.weekRow}>
                  {week.map((cell) => {
                    const tint = getCellStyle(cell);
                    const isSelected = cell.dateStr === selectedDate;
                    const isToday = cell.dateStr === todayStr;
                    return (
                      <TouchableOpacity
                        key={cell.dateStr}
                        style={[
                          styles.dayCell,
                          tint && { backgroundColor: tint.bg, borderColor: tint.border, borderWidth: 1 },
                          isSelected && { backgroundColor: HR_ACCENT, borderWidth: 0 },
                          isToday && !isSelected && { borderWidth: 1, borderColor: C.dayCellTodayBorder },
                        ]}
                        onPress={() => dispatch(setSelectedDate(cell.dateStr))}
                      >
                        <Text style={[
                          styles.dayCellText,
                          { color: C.dayCellText },
                          !cell.inCurrentMonth && { color: C.dayCellTextMuted },
                          isSelected && { color: "#FFFFFF", fontWeight: "800" },
                        ]}>
                          {cell.day}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}

              <View style={[styles.legendRow, { borderTopColor: C.legendBorderTop }]}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: "#00C853" }]} />
                  <Text style={[styles.legendText, { color: C.legendText }]}>Present</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: "#FAC775" }]} />
                  <Text style={[styles.legendText, { color: C.legendText }]}>Leave</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: HR_ACCENT }]} />
                  <Text style={[styles.legendText, { color: C.legendText }]}>Holiday</Text>
                </View>
              </View>
            </>
          )}
        </View>

        {usingFallback && (
          <View style={styles.fallbackBanner}>
            <MaterialCommunityIcons name="information-outline" size={15} color="#EF9F27" />
            <Text style={styles.fallbackText}>Showing sample data - live records unavailable</Text>
          </View>
        )}

        <View style={[styles.summary, { backgroundColor: C.cardBg, borderColor: C.cardBorder, shadowColor: C.shadowColor }]}>
          <View style={styles.summaryItem}><Text style={[styles.summaryVal, { color: "#00C853" }]}>{present}</Text><Text style={[styles.summaryLbl, { color: C.summaryLbl }]}>Present</Text></View>
          <View style={styles.summaryItem}><Text style={[styles.summaryVal, { color: "#F44336" }]}>{absent}</Text><Text style={[styles.summaryLbl, { color: C.summaryLbl }]}>Absent</Text></View>
          <View style={styles.summaryItem}><Text style={[styles.summaryVal, { color: "#FF6F00" }]}>{late}</Text><Text style={[styles.summaryLbl, { color: C.summaryLbl }]}>Late</Text></View>
        </View>

        <Text style={[styles.sectionLabel, { color: C.sectionLabel }]}>Team records — {selectedDate}</Text>

        <FlatList
          data={dayRecords}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const badge = getBadgeColors(item.status);
            return (
              <TouchableOpacity
                style={[styles.card, { backgroundColor: C.cardBg, borderColor: C.cardBorder, shadowColor: C.shadowColor }]}
                onPress={() => toggleStatus(item.id, item.status)}
              >
                <View>
                  <Text style={[styles.name, { color: C.name }]}>{item.employeeName}</Text>
                  <Text style={[styles.time, { color: C.time }]}>{item.checkIn ? `${item.checkIn} - ${item.checkOut}` : "No check-in"}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                  <Text style={[styles.badgeText, { color: badge.text }]}>{item.status.toUpperCase()}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={{ paddingVertical: 24, alignItems: "center" }}>
              <Text style={[styles.time, { color: C.time }]}>No records for this date</Text>
            </View>
          }
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  fallbackBanner: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 16, marginTop: 4, backgroundColor: "rgba(250,199,117,0.12)", borderWidth: 1, borderColor: "rgba(250,199,117,0.35)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 },
  fallbackText: { fontSize: 11.5, color: "#FAC775", fontWeight: "500", flexShrink: 1 },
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
  title: { fontSize: 20, fontWeight: "bold", marginLeft: 12 },

  calendarCard: {
    marginHorizontal: 16,
    marginTop: 4,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  calHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  calNavBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  calMonthLabel: { fontSize: 15, fontWeight: "700" },
  calScopeNote: { fontSize: 10.5, marginBottom: 10 },

  weekdayRow: { flexDirection: "row", marginBottom: 6 },
  weekdayLabel: { flex: 1, textAlign: "center", fontSize: 10.5, fontWeight: "700" },
  weekRow: { flexDirection: "row", marginBottom: 6 },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    marginHorizontal: 2,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCellText: { fontSize: 12.5, fontWeight: "600" },

  legendRow: { flexDirection: "row", gap: 16, marginTop: 6, paddingTop: 10, borderTopWidth: 1 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 10.5, fontWeight: "600" },

  summary: {
    flexDirection: "row",
    margin: 16,
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
    zIndex: 2,
  },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryVal: { fontSize: 26, fontWeight: "800" },
  summaryLbl: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  sectionLabel: { fontSize: 12, fontWeight: "700", marginHorizontal: 20, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  list: { paddingBottom: 80, zIndex: 2 },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  name: { fontSize: 14, fontWeight: "600" },
  time: { fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: "700" },
});

export default HRAttendanceScreen;