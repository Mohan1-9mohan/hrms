import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchLeaves, approveRejectLeave } from "../../store/slices/leaveSlice";
import { LeaveStatus } from "../../types";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#910412";

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  approved: { bg: "rgba(0,200,100,0.15)", border: "rgba(0,200,100,0.4)", text: "#00C853" },
  rejected: { bg: "rgba(255,50,50,0.15)", border: "rgba(255,50,50,0.4)", text: "#F44336" },
  pending:  { bg: "rgba(255,100,0,0.15)", border: "rgba(255,100,0,0.4)", text: "#FF6F00" },
};

const TABS: LeaveStatus[] = ["pending", "approved", "rejected"];

const LeaveScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const requests = useSelector((state: RootState) => state.leave?.requests ?? []);
  const loading = useSelector((state: RootState) => state.leave?.loading ?? false);
  const [filter, setFilter] = useState<LeaveStatus>("pending");

  useEffect(() => { if (email) dispatch(fetchLeaves(email)); }, [email]);

  const filtered = requests.filter((r) => r.status === filter);
  const counts = TABS.reduce((acc, t) => ({ ...acc, [t]: requests.filter(r => r.status === t).length }), {} as Record<string, number>);

  const handleAction = (id: string, status: LeaveStatus) => {
    dispatch(approveRejectLeave({ email, id, status }));
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#1a0000", "#120808", "#0D0D0D"]} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity onPress={() => { let nav: any = navigation; while (nav) { if (nav.getState?.()?.type === "drawer") { nav.dispatch(DrawerActions.openDrawer()); return; } nav = nav.getParent?.(); } }} style={styles.menuBtn}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Leave Requests</Text>
          <Text style={styles.headerSubtitle}>Approve or reject employee leave</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: ACCENT }]}>
          <Text style={styles.countText}>{counts["pending"] || 0}</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, filter === tab && { backgroundColor: ACCENT, borderColor: ACCENT }]}
            onPress={() => setFilter(tab)}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>{tab}</Text>
            {counts[tab] > 0 && (
              <View style={[styles.tabBadge, { backgroundColor: filter === tab ? "rgba(255,255,255,0.3)" : "rgba(145,4,18,0.3)" }]}>
                <Text style={styles.tabBadgeText}>{counts[tab]}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={ACCENT} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const badge = STATUS_COLORS[item.status] || STATUS_COLORS.pending;
            return (
              <View style={styles.card}>
                <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
                <View style={styles.cardHeader}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{item.employeeName?.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.employeeName}</Text>
                    <Text style={styles.meta}>{item.role} · {item.leaveType}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                    <Text style={[styles.badgeText, { color: badge.text }]}>{item.status}</Text>
                  </View>
                </View>
                <View style={styles.dateRow}>
                  <MaterialCommunityIcons name="calendar-range" size={14} color="#9E9E9E" />
                  <Text style={styles.dates}>{item.fromDate} → {item.toDate}</Text>
                  <View style={styles.daysBadge}><Text style={styles.daysText}>{item.days}d</Text></View>
                </View>
                {item.reason ? <Text style={styles.reason}>{item.reason}</Text> : null}
                {item.status === "pending" && (
                  <View style={styles.actions}>
                    <TouchableOpacity style={styles.btnWrapper} onPress={() => handleAction(item.id, "approved")}>
                      <LinearGradient colors={["#00c853", "#007c34"]} style={styles.btnGradient}>
                        <MaterialCommunityIcons name="check" size={16} color="#FFF" />
                        <Text style={styles.btnText}>Approve</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.btnWrapper} onPress={() => handleAction(item.id, "rejected")}>
                      <LinearGradient colors={["#f44336", "#b71c1c"]} style={styles.btnGradient}>
                        <MaterialCommunityIcons name="close" size={16} color="#FFF" />
                        <Text style={styles.btnText}>Reject</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="beach" size={60} color={ACCENT} />
              <Text style={styles.emptyTitle}>No {filter} requests</Text>
              <Text style={styles.emptyText}>All caught up!</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, zIndex: 2 },
  menuBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 11, color: "#9E9E9E", marginTop: 2 },
  countBadge: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  countText: { fontSize: 14, fontWeight: "800", color: "#FFFFFF" },
  tabs: { flexDirection: "row", paddingHorizontal: 16, paddingBottom: 12, gap: 8, zIndex: 2 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", gap: 4 },
  tabText: { fontSize: 11, fontWeight: "600", color: "#A0A0A0", textTransform: "capitalize" },
  tabTextActive: { color: "#FFFFFF" },
  tabBadge: { paddingHorizontal: 5, paddingVertical: 1, borderRadius: 8 },
  tabBadgeText: { fontSize: 9, fontWeight: "800", color: "#FFFFFF" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, borderColor: "rgba(145,4,18,0.25)", padding: 14, marginBottom: 12, overflow: "hidden" },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  avatarCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(145,4,18,0.25)", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 16, fontWeight: "800", color: "#f87171" },
  name: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
  meta: { fontSize: 11, color: "#9E9E9E", marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  badgeText: { fontSize: 10, fontWeight: "700", textTransform: "capitalize" },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  dates: { fontSize: 12, color: "#CCCCCC", flex: 1 },
  daysBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: "rgba(145,4,18,0.2)" },
  daysText: { fontSize: 10, fontWeight: "700", color: "#f87171" },
  reason: { fontSize: 12, color: "#9E9E9E", marginBottom: 8 },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
  btnWrapper: { flex: 1, borderRadius: 10, overflow: "hidden" },
  btnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10 },
  btnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  empty: { alignItems: "center", paddingVertical: 80 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginTop: 16, marginBottom: 8, textTransform: "capitalize" },
  emptyText: { fontSize: 13, color: "#9E9E9E" },
});

export default LeaveScreen;
