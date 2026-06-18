import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector, shallowEqual } from "react-redux";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { RootState } from "../../store";
import { addEmployee } from "../../store/slices/employeeSlice";
import { Employee } from "../../types";

const ACCENT = "#910412";

const statusColor = (status: string) => {
  if (status === "Active") return "#00C853";
  if (status === "On Leave") return "#FF6F00";
  return "#F44336";
};

const getStatusBadgeColors = (status: string) => {
  if (status === "Active") {
    return {
      bg: "rgba(0, 200, 100, 0.15)",
      border: "rgba(0, 200, 100, 0.4)",
      text: "#00C853",
    };
  }
  if (status === "On Leave") {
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

const EmployeesScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const employees = useSelector(
    (state: RootState) => state.employees?.list ?? [],
    shallowEqual
  );
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase()) ||
      e.role.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    const id = `EMP${String(employees.length + 1).padStart(3, "0")}`;
    dispatch(
      addEmployee({
        id,
        name: "New Employee",
        role: "Associate",
        department: "Engineering",
        status: "Active",
        avatar: "NE",
        email: "new@whizzon.com",
        phone: "+91 90000 00000",
        joinDate: new Date().toISOString().split("T")[0],
      })
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#120808", "#0D0D0D", "#0D0D0D"]}
        locations={[0, 0.35, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => { let nav: any = navigation; while (nav) { if (nav.getState?.()?.type === "drawer") { nav.dispatch(DrawerActions.openDrawer()); return; } nav = nav.getParent?.(); } }}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Employee Directory</Text>
        <Text style={styles.countBadge}>{employees.length}</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={18} color={ACCENT} style={styles.searchIcon} />
        <TextInput
          style={styles.search}
          placeholder="Search by name, role, department..."
          placeholderTextColor="#A0A0A0"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Employee List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const badge = getStatusBadgeColors(item.status);
          return (
            <TouchableOpacity style={styles.card} onPress={() => setSelectedEmployee(item)}>
              <View style={styles.avatarContainer}>
                <View style={[styles.avatar, { borderColor: ACCENT }]}>
                  <Text style={styles.avatarText}>{item.avatar}</Text>
                </View>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.empId}>{item.id}</Text>
                <Text style={styles.meta}>{item.role} • {item.department}</Text>
              </View>
              <View style={styles.rightSection}>
                <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                  <View style={[styles.dot, { backgroundColor: badge.text }]} />
                  <Text style={[styles.badgeText, { color: badge.text }]}>
                    {item.status}
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={16} color="#A0A0A0" style={{ marginTop: 8 }} />
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="account-search" size={48} color={ACCENT} />
            <Text style={styles.emptyText}>No employees found</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleAdd}>
        <LinearGradient
          colors={["#910412", "#500208"]}
          style={styles.fabGradient}
        >
          <Text style={styles.fabText}>+</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Employee Detail Modal */}
      {selectedEmployee && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <LinearGradient
              colors={["#1a0000", "#0D0D0D", "#1a0005"]}
              style={StyleSheet.absoluteFill}
            />
            <AnimatedOrb style={styles.orb1} />

            {/* Close button */}
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setSelectedEmployee(null)}
            >
              <MaterialCommunityIcons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Avatar */}
              <View style={styles.modalAvatarContainer}>
                <View style={[styles.avatarLarge, { borderColor: ACCENT }]}>
                  <Text style={styles.avatarLargeText}>{selectedEmployee.avatar}</Text>
                </View>
                <View style={[styles.modalStatusBadge, {
                  backgroundColor: getStatusBadgeColors(selectedEmployee.status).bg,
                  borderColor: getStatusBadgeColors(selectedEmployee.status).border
                }]}>
                  <View style={[styles.dot, { backgroundColor: statusColor(selectedEmployee.status) }]} />
                  <Text style={[styles.modalStatusText, { color: statusColor(selectedEmployee.status) }]}>
                    {selectedEmployee.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.modalName}>{selectedEmployee.name}</Text>
              <Text style={styles.modalRole}>{selectedEmployee.role}</Text>
              <Text style={styles.modalEmpId}>{selectedEmployee.id}</Text>

              {/* Info Section */}
              <View style={styles.infoSection}>
                <Text style={styles.infoSectionTitle}>CONTACT INFORMATION</Text>
                
                <View style={styles.infoRow}>
                  <MaterialCommunityIcons name="email-outline" size={16} color={ACCENT} />
                  <Text style={styles.infoLabel}>EMAIL</Text>
                </View>
                <Text style={styles.infoValue}>{selectedEmployee.email}</Text>

                <View style={styles.infoRow}>
                  <MaterialCommunityIcons name="phone-outline" size={16} color={ACCENT} />
                  <Text style={styles.infoLabel}>PHONE</Text>
                </View>
                <Text style={styles.infoValue}>{selectedEmployee.phone}</Text>

                <View style={styles.infoRow}>
                  <MaterialCommunityIcons name="calendar-outline" size={16} color={ACCENT} />
                  <Text style={styles.infoLabel}>JOINING DATE</Text>
                </View>
                <Text style={styles.infoValue}>{selectedEmployee.joinDate}</Text>

                <View style={styles.infoRow}>
                  <MaterialCommunityIcons name="office-building" size={16} color={ACCENT} />
                  <Text style={styles.infoLabel}>DEPARTMENT</Text>
                </View>
                <Text style={styles.infoValue}>{selectedEmployee.department}</Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setSelectedEmployee(null)}
            >
              <LinearGradient colors={["#910412", "#500208"]} style={styles.closeBtnGradient}>
                <Text style={styles.closeBtnText}>Close</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    paddingTop: 20,
    zIndex: 2,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    textShadowColor: ACCENT,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
    marginLeft: 12,
  },
  countBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    zIndex: 2,
  },
  searchIcon: { marginRight: 8 },
  search: {
    flex: 1,
    paddingVertical: 12,
    color: "#FFFFFF",
    fontSize: 14,
  },
  list: { paddingHorizontal: 16, paddingBottom: 100, zIndex: 2 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 12,
    marginBottom: 10,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  avatarContainer: { marginRight: 12 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1.5,
    borderColor: ACCENT,
  },
  avatarText: {
    fontWeight: "800",
    fontSize: 14,
    color: "#FFFFFF",
  },
  info: { flex: 1 },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  empId: { fontSize: 11, color: "#A0A0A0", fontWeight: "600", marginTop: 1 },
  meta: { fontSize: 12, color: "#A0A0A0", marginTop: 2 },
  rightSection: { alignItems: "flex-end" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
    elevation: 6,
    zIndex: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  fabGradient: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  fabText: { color: "#FFFFFF", fontSize: 28, fontWeight: "bold" },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyText: { color: "#A0A0A0", fontSize: 14, marginTop: 12 },

  // Modal
  modalOverlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    padding: 20,
    zIndex: 100,
  },
  modalCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    padding: 20,
    maxHeight: "85%",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 8,
  },
  closeIcon: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
    padding: 6,
  },
  modalAvatarContainer: { alignItems: "center", marginTop: 20, marginBottom: 12 },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 2.5,
    borderColor: ACCENT,
    marginBottom: 10,
  },
  avatarLargeText: {
    fontWeight: "800",
    fontSize: 28,
    color: "#FFFFFF",
  },
  modalStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  modalStatusText: { fontSize: 12, fontWeight: "700" },
  modalName: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    color: "#FFFFFF",
    textShadowColor: ACCENT,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  modalRole: {
    fontSize: 14,
    textAlign: "center",
    color: "#A0A0A0",
    marginTop: 4,
  },
  modalEmpId: {
    fontSize: 12,
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
    marginTop: 2,
    marginBottom: 16,
  },
  infoSection: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    padding: 16,
    marginBottom: 16,
  },
  infoSectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  infoLabel: {
    fontSize: 10,
    color: "#A0A0A0",
    fontWeight: "700",
    letterSpacing: 1,
    marginLeft: 6,
  },
  infoValue: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "500",
    marginTop: 2,
    marginLeft: 22,
  },
  closeBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  closeBtnGradient: {
    padding: 14,
    alignItems: "center",
  },
  closeBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
});

export default EmployeesScreen;


