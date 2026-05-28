import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { RootState } from "../../store";
import { updateLeaveStatus } from "../../store/slices/leaveSlice";
import { LeaveStatus } from "../../types";

const LeaveScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const requests = useSelector((state: RootState) => state.leave.requests);
  const [filter, setFilter] = useState<LeaveStatus | "all">("pending");
  const filtered = filter === "all" ? requests : requests.filter((r) => r.status === filter);

  const statusColor = (status: LeaveStatus) => {
    if (status === "approved") return ADMIN_THEME.success;
    if (status === "rejected") return ADMIN_THEME.danger;
    return ADMIN_THEME.warning;
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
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
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.employeeName}</Text>
            <Text style={styles.meta}>{item.role} • {item.leaveType}</Text>
            <Text style={styles.dates}>{item.fromDate} to {item.toDate} ({item.days} days)</Text>
            <Text style={styles.reason}>{item.reason}</Text>
            <View style={[styles.badge, { backgroundColor: statusColor(item.status) + "22" }]}>
              <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>{item.status}</Text>
            </View>
            {item.status === "pending" && (
              <View style={styles.actions}>
                <TouchableOpacity style={[styles.btn, { backgroundColor: ADMIN_THEME.success }]} onPress={() => dispatch(updateLeaveStatus({ id: item.id, status: "approved" }))}>
                  <Text style={styles.btnText}>Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, { backgroundColor: ADMIN_THEME.danger }]} onPress={() => dispatch(updateLeaveStatus({ id: item.id, status: "rejected" }))}>
                  <Text style={styles.btnText}>Reject</Text>
                </TouchableOpacity>
              </View>
            )}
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
  tabs: { flexDirection: "row", padding: 12, gap: 8 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: "#FFFFFF", alignItems: "center", borderWidth: 1, borderColor: "#E0E0E0" },
  tabText: { fontSize: 12, fontWeight: "600", color: "#757575", textTransform: "capitalize" },
  tabTextActive: { color: "#FFFFFF" },
  card: { backgroundColor: "#FFFFFF", marginHorizontal: 16, marginBottom: 10, padding: 14, borderRadius: 8, elevation: 2 },
  name: { fontSize: 15, fontWeight: "bold" },
  meta: { fontSize: 12, color: "#757575", marginTop: 2 },
  dates: { fontSize: 12, color: "#424242", marginTop: 4 },
  reason: { fontSize: 12, color: "#757575", marginTop: 6 },
  badge: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  actions: { flexDirection: "row", marginTop: 10, gap: 8 },
  btn: { flex: 1, padding: 10, borderRadius: 6, alignItems: "center" },
  btnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 13 },
});

export default LeaveScreen;
