import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, FlatList, Modal, ScrollView } from "react-native";
import { markNotificationRead } from "../../store/slices/notificationSlice";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { TouchableOpacity } from "react-native";
import Header from "../../components/Header";
import StatCard from "../../components/StatCard";
import ActivityItem from "../../components/ActivityItem";
import QuickActionButton from "../../components/QuickActionButton";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { punchInAttendance, punchOutAttendance } from "../../store/slices/attendanceSlice";

const RED = "#C0392B";

const AdminDashboardScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const employees = useSelector((state: RootState) => state.employees?.list ?? []);
const records = useSelector((state: RootState) => state.attendance?.records ?? []);
const requests = useSelector((state: RootState) => state.leave?.requests ?? []);
const timesheets = useSelector((state: RootState) => state.timesheet?.list ?? []);
const user = useSelector((state: RootState) => state.auth.user);
  const notifCount = useSelector((state: RootState) => (state as any).notifications?.unreadCount ?? 0);
  const notifications = useSelector((state: RootState) => (state as any).notifications?.list ?? []);
  const userEmail = useSelector((state: RootState) => (state as any).auth?.user?.email ?? "");
  const [notifModalVisible, setNotifModalVisible] = useState(false);

  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [isPunchedOut, setIsPunchedOut] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [punchLoading, setPunchLoading] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clockRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    clockRef.current = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      if (clockRef.current) clearInterval(clockRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Sync punch state with today's attendance record from backend
  useEffect(() => {
    if (!user?.email) return;
    const todayStr = new Date().toISOString().split("T")[0];
    const myRecord = records.find(
      (r) => r.date === todayStr && r.employeeName?.toLowerCase() === user.email.toLowerCase()
    );
    if (myRecord) {
      if (myRecord.checkIn && !myRecord.checkOut) {
        setIsPunchedIn(true);
        setIsPunchedOut(false);
      } else if (myRecord.checkIn && myRecord.checkOut) {
        setIsPunchedIn(false);
        setIsPunchedOut(true);
      }
    }
  }, [records, user]);

  const formatTimer = (secs: number) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, "0");
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const formatCurrentTime = (date: Date) =>
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

  const handlePunchIn = async () => {
    if (isPunchedIn || punchLoading || !user?.email) return;
    setPunchLoading(true);
    try {
      const now = new Date();
      await dispatch(
        punchInAttendance({
          email: user.email,
          data: {
            checkIn: now.toTimeString().slice(0, 5),
            employeeName: user.email,
          },
        })
      ).unwrap();
      setIsPunchedIn(true);
      setIsPunchedOut(false);
      setElapsedSeconds(0);
      intervalRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    } catch (err) {
      console.warn("Punch in failed:", err);
    } finally {
      setPunchLoading(false);
    }
  };

  const handlePunchOut = async () => {
    if (!isPunchedIn || isPunchedOut || punchLoading || !user?.email) return;
    setPunchLoading(true);
    try {
      const todayStr = new Date().toISOString().split("T")[0];
      const myRecord = records.find(
        (r) => r.date === todayStr && r.employeeName?.toLowerCase() === user.email.toLowerCase()
      );
      const now = new Date();
      await dispatch(
        punchOutAttendance({
          email: user.email,
          id: myRecord?.id || "",
          data: {
            checkOut: now.toTimeString().slice(0, 5),
          },
        })
      ).unwrap();
      setIsPunchedOut(true);
      setIsPunchedIn(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    } catch (err) {
      console.warn("Punch out failed:", err);
    } finally {
      setPunchLoading(false);
    }
  };

  const statusLabel = punchLoading
    ? "Updating..."
    : isPunchedIn
    ? "Working"
    : isPunchedOut
    ? "Punched Out"
    : "Not started";

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const todayStr = new Date().toISOString().split("T")[0];
  const todayRecords = records.filter((r) => r.date === todayStr);
  const loggedInToday = todayRecords.filter(
    (r) => r.status === "present" || r.status === "late"
  ).length;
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
    ...records
      .filter((r) => r.status !== "absent")
      .map((a) => ({
        id: `att-${a.id}`,
        message: `${a.employeeName} punched in at ${a.checkIn || "09:00 AM"}`,
        date: a.date || "",
        time: a.date || "Recent",
        status: "approved" as "approved" | "draft",
      })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);

  return (
    <>
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#0D0D0D", "#1a0005"]}
        style={StyleSheet.absoluteFillObject}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <TouchableOpacity
        style={[styles.menuRow, { paddingTop: insets.top + 16 }]}
        onPress={() => { let nav: any = navigation; while (nav) { if (nav.getState?.()?.type === "drawer") { nav.dispatch(DrawerActions.openDrawer()); return; } nav = nav.getParent?.(); } }}
      >
        <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Header
          title="Welcome back, Admin"
          subtitle={today}
          primaryColor={ADMIN_THEME.primary}
          avatarText="AU"
          userName="Admin User"
          notificationCount={notifCount}
          onNotificationPress={() => setNotifModalVisible(true)}
          onProfilePress={() => navigation.navigate("Profile")}
        />

        <View style={styles.content}>

          {/* Attendance Card */}
          <View style={styles.attendanceCard}>
            <Text style={styles.employeeId}>AD-001</Text>
            <Text style={styles.currentTimeLabel}>CURRENT TIME</Text>
            <Text style={styles.liveTime}>{formatCurrentTime(currentTime)}</Text>

            <View style={styles.hoursRow}>
              <MaterialCommunityIcons name="timer-outline" size={16} color={RED} />
              <Text style={styles.hoursLabel}>  Hours Worked:</Text>
              <Text style={[styles.hoursTimer, isPunchedIn && styles.hoursTimerActive]}>
                {formatTimer(elapsedSeconds)}
              </Text>
            </View>

            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: isPunchedIn ? "#00C853" : "#888888" }]} />
              <Text style={styles.statusText}>{statusLabel}</Text>
            </View>

            <View style={styles.punchRow}>
              <TouchableOpacity
                style={[styles.punchInBtn, (isPunchedIn || punchLoading) && styles.punchBtnDisabled]}
                onPress={handlePunchIn}
                activeOpacity={0.8}
                disabled={isPunchedIn || punchLoading}
              >
                <MaterialCommunityIcons name="login" size={18} color="#FFFFFF" />
                <Text style={styles.punchBtnText}>  Punch In</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.punchOutBtn, (!isPunchedIn || isPunchedOut || punchLoading) && styles.punchBtnDisabled]}
                onPress={handlePunchOut}
                activeOpacity={0.8}
                disabled={!isPunchedIn || isPunchedOut || punchLoading}
              >
                <MaterialCommunityIcons name="logout" size={18} color="#FFFFFF" />
                <Text style={styles.punchBtnText}>  Punch Out</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <StatCard
              title="LOGGED IN TODAY"
              value={loggedInToday}
              iconName="login"
              iconColor={ADMIN_THEME.primary}
              iconBg={ADMIN_THEME.light}
            />
            <StatCard
              title="LATE ARRIVALS"
              value={lateArrivals}
              iconName="alert"
              iconColor={ADMIN_THEME.warning}
              iconBg="#FFF3E0"
            />
            <StatCard
              title="NOT YET LOGGED IN"
              value={notYetLoggedIn}
              iconName="account-off"
              iconColor="#A0A0A0"
              iconBg="#F5F5F5"
            />
          </View>

          {/* Recent Activity */}
          <View style={styles.activityContainer}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <FlatList
              data={activities}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ActivityItem
                  message={item.message}
                  time={item.time}
                  status={item.status}
                />
              )}
              scrollEnabled={false}
            />
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              <QuickActionButton
                label="View Payslips"
                iconName="file-document"
                iconColor={ADMIN_THEME.primary}
                iconBg={ADMIN_THEME.light}
                onPress={() => navigation.navigate("HR Docs")}
              />
              <QuickActionButton
                label="My Projects"
                iconName="briefcase"
                iconColor="#7B1FA2"
                iconBg="#F3E5F5"
                onPress={() => navigation.navigate("Projects")}
              />
              <QuickActionButton
                label="Timesheets"
                iconName="clock"
                iconColor="#1565C0"
                iconBg="#E3F2FD"
                onPress={() => navigation.navigate("Timesheets")}
              />
              <QuickActionButton
                label="Shifts"
                iconName="calendar"
                iconColor={ADMIN_THEME.warning}
                iconBg="#FFF3E0"
                onPress={() => navigation.navigate("Shifts")}
              />
            </View>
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
  menuRow: {
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: "transparent",
  },
  content: { padding: 16 },
  attendanceCard: {
    backgroundColor: "rgba(120, 0, 0, 0.35)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(200, 0, 0, 0.3)",
    padding: 20,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: RED,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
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
    color: "rgba(255,100,100,0.6)",
    fontWeight: "700",
    marginLeft: 8,
  },
  hoursTimerActive: { color: "#FF4444" },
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
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 7 },
  statusText: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontWeight: "600" },
  punchRow: { flexDirection: "row", width: "100%", gap: 12 },
  punchInBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: RED,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: RED,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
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
  punchBtnDisabled: { opacity: 0.45 },
  punchBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  statsRow: { flexDirection: "row", marginBottom: 16 },
  activityContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    padding: 16,
    paddingBottom: 8,
  },
  quickActions: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    marginTop: 16,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  notifOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-start", alignItems: "flex-end" },
  notifPanel: { width: 320, maxHeight: 420, marginTop: 70, marginRight: 16, backgroundColor: "#1a0000", borderRadius: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", overflow: "hidden" },
  notifPanelHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.1)" },
  notifPanelTitle: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  notifMarkAll: { color: "#910412", fontSize: 12, fontWeight: "600" },
  notifList: { maxHeight: 340 },
  notifEmpty: { color: "#A0A0A0", fontSize: 13, textAlign: "center", paddingVertical: 32 },
  notifItem: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
  notifItemUnread: { backgroundColor: "rgba(145,4,18,0.12)" },
  notifItemDot: { width: 18, alignItems: "center", paddingTop: 4 },
  notifUnreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#910412" },
  notifItemTitle: { color: "#FFFFFF", fontSize: 13, fontWeight: "600", marginBottom: 2 },
  notifItemMessage: { color: "#A0A0A0", fontSize: 12, lineHeight: 17 },
});

export default AdminDashboardScreen;
