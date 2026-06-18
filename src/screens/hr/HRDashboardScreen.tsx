import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Modal,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch, shallowEqual } from "react-redux";
import { AppDispatch } from "../../store";
import { markNotificationRead } from "../../store/slices/notificationSlice";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import QuickActionButton from "../../components/QuickActionButton";
import { RootState } from "../../store";
import {
  AttendanceRecord,
  Employee,
  LeaveRequest,
  Project,
  Timesheet,
} from "../../types";

const ACCENT = "#0343a8";
const PUNCH_BLUE = "#0343a8";
const PUNCH_BLUE_DARK = "#022d7a";

interface GlassStatProps {
  title: string;
  value: number;
  iconName: string;
}

const GlassStat = ({ title, value, iconName }: GlassStatProps) => (
  <View style={styles.glassStatCard}>
    <View style={[styles.glassStatIcon, { borderColor: ACCENT }]}>
      <MaterialCommunityIcons name={iconName as any} size={22} color={ACCENT} />
    </View>
    <Text style={styles.glassStatValue}>{value}</Text>
    <Text style={styles.glassStatLabel} numberOfLines={2}>{title}</Text>
  </View>
);

const HRDashboardScreen = () => {
  const navigation = useNavigation<any>();
  const notifCount = useSelector((state: RootState) => (state as any).notifications?.unreadCount ?? 0);
  const dispatch = useDispatch<AppDispatch>();
  const notifications = useSelector((state: RootState) => (state as any).notifications?.list ?? [], shallowEqual);
  const userEmail = useSelector((state: RootState) => (state as any).auth?.user?.email ?? "");
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const employees = useSelector((state: RootState) => state.employees?.list ?? [], shallowEqual) as Employee[];
  const records = useSelector((state: RootState) => state.attendance?.records ?? [], shallowEqual) as AttendanceRecord[];
  const requests = useSelector((state: RootState) => state.leave?.requests ?? [], shallowEqual) as LeaveRequest[];
  const timesheets = useSelector((state: RootState) => state.timesheet?.list ?? []);
const projects = useSelector((state: RootState) => state.project?.list ?? []);
  // -- Attendance clock state --------------------------------------------------
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [isPunchedOut, setIsPunchedOut] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clockRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    clockRef.current = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      if (clockRef.current) clearInterval(clockRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const formatTimer = (secs: number) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, "0");
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const formatCurrentTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const handlePunchIn = () => {
    if (isPunchedIn) return;
    setIsPunchedIn(true);
    setIsPunchedOut(false);
    setElapsedSeconds(0);
    intervalRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
  };

  const handlePunchOut = () => {
    if (!isPunchedIn || isPunchedOut) return;
    setIsPunchedOut(true);
    setIsPunchedIn(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const statusLabel = isPunchedIn ? "Working" : isPunchedOut ? "Punched Out" : "Not started";
  // ---------------------------------------------------------------------------

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  const todayStr = new Date().toISOString().split("T")[0];
  const todayRecords = records.filter((r) => r.date === todayStr);
  const totalEmployees = employees.length;
  const pendingLeaves = requests.filter((r) => r.status === "pending").length;
  const activeProjects = projects.filter((p) => p.status.toLowerCase() === "active").length;
  const presentToday = todayRecords.filter((r) => r.status === "present").length;
  const loggedInToday = todayRecords.filter((r) => r.status === "present" || r.status === "late").length;
  const lateArrivals = todayRecords.filter((r) => r.status === "late").length;
  const notYetLoggedIn = Math.max(0, employees.length - loggedInToday);

  const activities = [
    ...timesheets.map((t) => ({
      id: `ts-${t.id}`,
      message: `${t.employeeName} logged ${t.hours}h for ${t.project}`,
      date: t.date || "",
      time: t.date || "Recent",
      status: (t.status === "approved" ? "approved" : "draft") as "approved" | "draft",
    })),
    ...requests.map((r) => ({
      id: `lr-${r.id}`,
      message: `${r.employeeName} applied for ${r.leaveType} leave`,
      date: r.fromDate || "",
      time: r.fromDate || "Recent",
      status: (r.status === "approved" ? "approved" : "draft") as "approved" | "draft",
    })),
    ...records.filter((r) => r.status !== "absent").map((a) => ({
      id: `att-${a.id}`,
      message: `${a.employeeName} punched in at ${a.checkIn || "09:00 AM"}`,
      date: a.date || "",
      time: a.date || "Recent",
      status: "approved" as "approved" | "draft",
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);

  return (
    <>
    <View style={styles.root}>
      <LinearGradient
        colors={["#000a1a", "#000814", "#0D0D0D", "#0D0D0D"]}
        locations={[0, 0.35, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* -- Header ------------------------------------------------------- */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}
            style={styles.menuBtn}
          >
            <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("Profile")}
            style={[styles.avatar, { borderColor: ACCENT }]}
          >
            <Text style={styles.avatarText}>HU</Text>
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.welcomeTitle}>Welcome back, HR</Text>
            <Text style={styles.welcomeDate}>{today}</Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.bellBtn} onPress={() => setNotifModalVisible(true)}>
              <MaterialCommunityIcons name="bell-outline" size={22} color="#FFFFFF" />
              <View style={[styles.bellBadge, { backgroundColor: ACCENT }]}>
                <Text style={styles.bellBadgeText}>{notifCount}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.content}>

          {/* -- Attendance Card ---------------------------------------------- */}
          <View style={styles.attendanceCard}>
            <Text style={styles.employeeId}>HR-105</Text>
            <Text style={styles.currentTimeLabel}>CURRENT TIME</Text>
            <Text style={styles.liveTime}>{formatCurrentTime(currentTime)}</Text>

            <View style={styles.hoursRow}>
              <MaterialCommunityIcons name="timer-outline" size={16} color={ACCENT} />
              <Text style={styles.hoursLabel}>Hours Worked:</Text>
              <Text style={[styles.hoursTimer, isPunchedIn && styles.hoursTimerActive]}>
                {formatTimer(elapsedSeconds)}
              </Text>
            </View>

            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, {
                backgroundColor: isPunchedIn ? "#00C853" : isPunchedOut ? "#FF6F00" : "#A0A0A0"
              }]} />
              <Text style={styles.statusText}>{statusLabel}</Text>
            </View>

            <View style={styles.punchRow}>
              <TouchableOpacity
                style={[styles.punchInBtn, isPunchedIn && styles.punchBtnDisabled]}
                onPress={handlePunchIn}
                disabled={isPunchedIn}
              >
                <MaterialCommunityIcons name="clock-in" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.punchBtnText}>Punch In</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.punchOutBtn, !isPunchedIn && styles.punchBtnDisabled]}
                onPress={handlePunchOut}
                disabled={!isPunchedIn || isPunchedOut}
              >
                <MaterialCommunityIcons name="clock-out" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.punchBtnText}>Punch Out</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* -- Quick Actions ------------------------------------------------ */}
          <View style={styles.glassPanel}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              <QuickActionButton label="View Payslips" iconName="file-document" iconColor={ACCENT} iconBg="rgba(3, 67, 168, 0.25)" onPress={() => navigation.navigate("HR Docs")} />
              <QuickActionButton label="My Projects" iconName="briefcase" iconColor={ACCENT} iconBg="rgba(3, 67, 168, 0.2)" onPress={() => navigation.navigate("Projects")} />
              <QuickActionButton label="Timesheets" iconName="clock" iconColor={ACCENT} iconBg="rgba(3, 67, 168, 0.2)" onPress={() => navigation.navigate("Timesheets")} />
              <QuickActionButton label="Shifts" iconName="calendar" iconColor={ACCENT} iconBg="rgba(3, 67, 168, 0.2)" onPress={() => navigation.navigate("Shifts")} />
              <QuickActionButton label="HR Agent" iconName="robot" iconColor={ACCENT} iconBg="rgba(3, 67, 168, 0.2)" onPress={() => navigation.getParent()?.navigate("HRAgent" as never)} />
            </View>
          </View>

          {/* -- Stats Grid -------------------------------------------------- */}
          <View style={styles.statsRow}>
            <GlassStat title="EMPLOYEES" value={totalEmployees} iconName="account-group" />
            <GlassStat title="PENDING LEAVES" value={pendingLeaves} iconName="beach" />
          </View>
          <View style={styles.statsRow}>
            <GlassStat title="ACTIVE PROJECTS" value={activeProjects} iconName="briefcase" />
            <GlassStat title="PRESENT TODAY" value={presentToday} iconName="check-circle" />
          </View>
          <View style={styles.statsRow}>
            <GlassStat title="LOGGED IN TODAY" value={loggedInToday} iconName="login" />
            <GlassStat title="LATE ARRIVALS" value={lateArrivals} iconName="alert" />
            <GlassStat title="NOT YET LOGGED IN" value={notYetLoggedIn} iconName="account-off" />
          </View>

          {/* -- Recent Activity --------------------------------------------- */}
          <View style={styles.activityContainer}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <FlatList
              data={activities}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={styles.activityCard}>
                  <View style={styles.activityIcon}>
                    <MaterialCommunityIcons name="file-document-outline" size={18} color="#FFFFFF" />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityText}>{item.message}</Text>
                    <Text style={styles.activityDate}>{item.time}</Text>
                  </View>
                  <View style={[styles.activityBadge, {
                    backgroundColor: item.status === "approved" ? "rgba(0, 200, 100, 0.15)" : "rgba(255, 100, 0, 0.15)",
                    borderColor: item.status === "approved" ? "rgba(0, 200, 100, 0.4)" : "rgba(255, 100, 0, 0.4)"
                  }]}>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: item.status === "approved" ? "#00C853" : "#FF6F00" }}>
                      {item.status}
                    </Text>
                  </View>
                </View>
              )}
            />
          </View>

        </View>
      </ScrollView>
    </View>
      <Modal
        visible={notifModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNotifModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.notifOverlay}
          activeOpacity={1}
          onPress={() => setNotifModalVisible(false)}
        >
          <View style={styles.notifPanel}>
            <View style={styles.notifPanelHeader}>
              <Text style={styles.notifPanelTitle}>Notifications</Text>
              {notifCount > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    notifications
                      .filter((n: any) => n.status !== "read")
                      .forEach((n: any) => dispatch(markNotificationRead({ email: userEmail, id: n.id })));
                  }}
                >
                  <Text style={styles.notifMarkAll}>Mark all read</Text>
                </TouchableOpacity>
              )}
            </View>
            <FlatList
              data={notifications}
              keyExtractor={(item: any) => item.id}
              style={styles.notifList}
              ListEmptyComponent={
                <Text style={styles.notifEmpty}>No notifications yet</Text>
              }
              renderItem={({ item }: any) => (
                <TouchableOpacity
                  style={[styles.notifItem, item.status !== "read" && styles.notifItemUnread]}
                  onPress={() => {
                    if (item.status !== "read") {
                      dispatch(markNotificationRead({ email: userEmail, id: item.id }));
                    }
                  }}
                >
                  <View style={styles.notifItemDot}>
                    {item.status !== "read" && <View style={styles.notifUnreadDot} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.notifItemTitle}>{item.title}</Text>
                    <Text style={styles.notifItemMessage} numberOfLines={2}>{item.message}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  orb1: {
    position: "absolute", width: 250, height: 250, borderRadius: 999,
    backgroundColor: "rgba(3, 67, 168, 0.25)", top: -80, right: -60,
  },
  orb2: {
    position: "absolute", width: 200, height: 200, borderRadius: 999,
    backgroundColor: "rgba(3, 67, 168, 0.15)", bottom: 100, left: -60,
  },
  scroll: { paddingBottom: 80 },

  // -- Header ------------------------------------------------------------------
  header: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", paddingHorizontal: 16,
    paddingTop: 16, zIndex: 2,
  },
  menuBtn: { paddingVertical: 6 },
  welcomeTitle: { fontSize: 20, fontWeight: "800", color: "#FFFFFF" },
  welcomeDate: { fontSize: 12, color: "#A0A0A0", marginTop: 4, maxWidth: 200 },
  headerRight: { flexDirection: "row", alignItems: "center" },
  bellBtn: { position: "relative", marginRight: 16 },
  bellBadge: {
    position: "absolute", top: -4, right: -4,
    width: 16, height: 16, borderRadius: 8,
    alignItems: "center", justifyContent: "center",
  },
  bellBadgeText: { fontSize: 9, color: "#FFFFFF", fontWeight: "bold" },
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)", borderWidth: 1.5,
  },
  avatarText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 13 },
  content: { padding: 16, zIndex: 2 },

  // -- Attendance Card ----------------------------------------------------------
  attendanceCard: {
    backgroundColor: "rgba(3, 67, 168, 0.2)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(3, 67, 168, 0.45)",
    padding: 20,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#0343a8",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 6,
  },
  employeeId: {
    fontSize: 42,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 6,
    textAlign: "center",
  },
  currentTimeLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.45)",
    letterSpacing: 3,
    textTransform: "uppercase",
    marginTop: 2,
    marginBottom: 4,
  },
  liveTime: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    fontWeight: "600",
    marginBottom: 14,
    letterSpacing: 1,
  },
  hoursRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  hoursLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.65)",
    fontWeight: "600",
  },
  hoursTimer: {
    fontSize: 14,
    color: "rgba(100,150,255,0.6)",
    fontWeight: "700",
    marginLeft: 8,
    fontVariant: ["tabular-nums"],
  },
  hoursTimerActive: {
    color: "#4A90FF",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 18,
  },
  statusDot: {
    width: 8, height: 8, borderRadius: 4, marginRight: 7,
  },
  statusText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontWeight: "600",
  },
  punchRow: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  punchInBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0343a8",
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: "#0343a8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.55,
    shadowRadius: 10,
    elevation: 4,
  },
  punchOutBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    paddingVertical: 14,
    borderRadius: 14,
  },
  punchBtnDisabled: {
    opacity: 0.45,
  },
  punchBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  // -- Stats --------------------------------------------------------------------
  statsRow: { flexDirection: "row", marginBottom: 8 },
  glassStatCard: {
    flex: 1, marginHorizontal: 4,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20, borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    padding: 12, alignItems: "center",
    minHeight: 110, justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 32, elevation: 4,
  },
  glassStatIcon: {
    width: 40, height: 40, borderRadius: 20, borderWidth: 1.5,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    alignItems: "center", justifyContent: "center", marginBottom: 8,
  },
  glassStatValue: { fontSize: 28, fontWeight: "800", color: "#FFFFFF", marginBottom: 4 },
  glassStatLabel: {
    fontSize: 11, color: "#A0A0A0", fontWeight: "700",
    textTransform: "uppercase", textAlign: "center", letterSpacing: 1.5,
  },

  // -- Glass Panel (Quick Actions) -----------------------------------------------
  glassPanel: {
    backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 20,
    borderWidth: 1, borderColor: "rgba(255, 255, 255, 0.12)",
    marginBottom: 16, marginTop: 8, overflow: "hidden",
    shadowColor: "#000000", shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 32, elevation: 4,
  },
  sectionTitle: {
    fontSize: 16, fontWeight: "700", color: "#FFFFFF",
    padding: 16, paddingBottom: 8,
  },
  quickActionsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 8, paddingBottom: 16 },

  // -- Recent Activity ----------------------------------------------------------
  activityContainer: {
    backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 20,
    borderWidth: 1, borderColor: "rgba(255, 255, 255, 0.12)",
    marginBottom: 16, marginTop: 8, overflow: "hidden",
    shadowColor: "#000000", shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 32, elevation: 4,
  },
  activityCard: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: "rgba(255, 255, 255, 0.08)",
  },
  activityIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1, borderColor: "rgba(255, 255, 255, 0.15)",
    justifyContent: "center", alignItems: "center", marginRight: 12,
  },
  activityContent: { flex: 1 },
  activityText: { fontSize: 13, fontWeight: "600", color: "#FFFFFF" },
  activityDate: { fontSize: 11, color: "#A0A0A0", marginTop: 2 },
  activityBadge: {
    paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 6, borderWidth: 1,
  },
  notifOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-start", alignItems: "flex-end" },
  notifPanel: { width: 320, maxHeight: 420, marginTop: 70, marginRight: 16, backgroundColor: "#13243f", borderRadius: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", overflow: "hidden" },
  notifPanelHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.1)" },
  notifPanelTitle: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  notifMarkAll: { color: "#6ba3ff", fontSize: 12, fontWeight: "600" },
  notifList: { maxHeight: 340 },
  notifEmpty: { color: "#A0A0A0", fontSize: 13, textAlign: "center", paddingVertical: 32 },
  notifItem: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
  notifItemUnread: { backgroundColor: "rgba(3,67,168,0.12)" },
  notifItemDot: { width: 18, alignItems: "center", paddingTop: 4 },
  notifUnreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#0343a8" },
  notifItemTitle: { color: "#FFFFFF", fontSize: 13, fontWeight: "600", marginBottom: 2 },
  notifItemMessage: { color: "#A0A0A0", fontSize: 12, lineHeight: 17 },
});

export default HRDashboardScreen;
