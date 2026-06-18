import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector, shallowEqual } from "react-redux";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { RootState } from "../../store";
import { updateLeaveStatus } from "../../store/slices/leaveSlice";
import { LeaveStatus } from "../../types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const LeaveScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const requests = useSelector((state: RootState) => state.leave?.requests ?? [], shallowEqual);
  const [filter, setFilter] = useState<LeaveStatus | "all">("pending");
  const filtered = filter === "all" ? requests : requests.filter((r) => r.status === filter);

  const getBadgeColors = (status: LeaveStatus) => {
    if (status === "approved") {
      return {
        bg: "rgba(0, 200, 100, 0.15)",
        border: "rgba(0, 200, 100, 0.4)",
        text: "#00C853",
      };
    }
    if (status === "rejected") {
      return {
        bg: "rgba(255, 50, 50, 0.15)",
        border: "rgba(255, 50, 50, 0.4)",
        text: "#F44336",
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
        <TouchableOpacity onPress={() => { let nav: any = navigation; while (nav) { if (nav.getState?.()?.type === "drawer") { nav.dispatch(DrawerActions.openDrawer()); return; } nav = nav.getParent?.(); } }}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Leave Requests</Text>
      </View>

      <View style={styles.tabs}>
        {(["pending", "approved", "rejected"] as LeaveStatus[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, filter === tab && { backgroundColor: ADMIN_THEME.primary }]}
            onPress={() => setFilter(tab)}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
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
              <Text style={styles.meta}>{item.role} • {item.leaveType}</Text>
              <Text style={styles.dates}>{item.fromDate} to {item.toDate} ({item.days} days)</Text>
              <Text style={styles.reason}>{item.reason}</Text>
              <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                <Text style={[styles.badgeText, { color: badge.text }]}>{item.status}</Text>
              </View>
              {item.status === "pending" && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.btnWrapper}
                    onPress={() => dispatch(updateLeaveStatus({ id: item.id, status: "approved" }))}
                  >
                    <LinearGradient colors={["#00c853", "#007c34"]} style={styles.btnGradient}>
                      <Text style={styles.btnText}>Approve</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.btnWrapper}
                    onPress={() => dispatch(updateLeaveStatus({ id: item.id, status: "rejected" }))}
                  >
                    <LinearGradient colors={["#f44336", "#b71c1c"]} style={styles.btnGradient}>
                      <Text style={styles.btnText}>Reject</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}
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
  tabs: { flexDirection: "row", padding: 12, gap: 8, zIndex: 2 },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  tabText: { fontSize: 12, fontWeight: "600", color: "#A0A0A0", textTransform: "capitalize" },
  tabTextActive: { color: "#FFFFFF" },
  list: { paddingBottom: 80, zIndex: 2 },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    marginHorizontal: 16,
    marginBottom: 10,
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
  meta: { fontSize: 12, color: "#A0A0A0", marginTop: 2 },
  dates: { fontSize: 12, color: "#FFFFFF", marginTop: 4, fontWeight: "500" },
  reason: { fontSize: 12, color: "#A0A0A0", marginTop: 6 },
  badge: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  actions: { flexDirection: "row", marginTop: 12, gap: 8 },
  btnWrapper: {
    flex: 1,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  btnGradient: {
    padding: 10,
    alignItems: "center",
  },
  btnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 13 },
});

export default LeaveScreen;


