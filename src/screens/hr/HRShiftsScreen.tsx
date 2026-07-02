import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, Modal, TextInput,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { createShiftThunk } from "../../store/slices/shiftSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";

const ACCENT = "#0343a8";

const HRShiftsScreen = () => {
  const navigation = useNavigation<any>();
  const shifts = useSelector((state: RootState) => state.shift?.list ?? []);
  const loading = useSelector((state: RootState) => state.shift?.loading ?? false);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const dispatch = useDispatch<AppDispatch>();
  const [addShiftVisible, setAddShiftVisible] = useState(false);
  const [newEmployeeEmail, setNewEmployeeEmail] = useState("");
  const [newEmployeeName, setNewEmployeeName] = useState("");
  const [newShiftName, setNewShiftName] = useState("General");
  const [newShiftDate, setNewShiftDate] = useState("");
  const [newStartTime, setNewStartTime] = useState("09:00");
  const [newEndTime, setNewEndTime] = useState("18:00");
  const [newLocation, setNewLocation] = useState("");
  const [shiftSubmitting, setShiftSubmitting] = useState(false);
  const [shiftError, setShiftError] = useState<string | null>(null);

  const handleCreateShift = async () => {
    if (!newEmployeeEmail || !newEmployeeName || !newShiftDate || !newStartTime || !newEndTime) {
      setShiftError("Please fill in all required fields");
      return;
    }
    setShiftSubmitting(true);
    setShiftError(null);
    try {
      await dispatch(
        createShiftThunk({
          email: newEmployeeEmail,
          data: {
            employee_email: newEmployeeEmail,
            employee_name: newEmployeeName,
            shift_name: newShiftName,
            shift_date: newShiftDate,
            start_time: newStartTime,
            end_time: newEndTime,
            location: newLocation,
          },
        })
      ).unwrap();
      setAddShiftVisible(false);
      setNewEmployeeEmail(""); setNewEmployeeName(""); setNewShiftName("General");
      setNewShiftDate(""); setNewStartTime("09:00"); setNewEndTime("18:00"); setNewLocation("");
    } catch (err) {
      setShiftError(err instanceof Error ? err.message : "Failed to create shift");
    } finally {
      setShiftSubmitting(false);
    }
  };

  const filters = [
    { id: "all", label: "All Shifts", icon: "calendar-month" },
    { id: "morning", label: "Morning", icon: "weather-sunny" },
    { id: "evening", label: "Evening", icon: "weather-sunset" },
    { id: "night", label: "Night", icon: "moon-waning-crescent" },
  ];

  const shiftData = shifts.map((shift: any) => ({
    id: shift.id,
    name: shift.name || "Shift",
    startTime: shift.startTime || "09:00 AM",
    endTime: shift.endTime || "05:00 PM",
    employees: shift.employees || 0,
    type: shift.type || "morning",
  }));

  const filteredShifts = shiftData.filter(
    (shift) => selectedFilter === "all" || shift.type === selectedFilter
  );

  const StatCard = ({ label, value, icon }: any) => (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>
        <MaterialCommunityIcons name={icon as any} size={20} color={ACCENT} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const ShiftTypeColor = (type: string) => {
    switch (type) {
      case "morning":
        return { bg: "rgba(251, 191, 36, 0.15)", border: "rgba(251, 191, 36, 0.4)", text: "#FFC107" };
      case "evening":
        return { bg: "rgba(249, 115, 22, 0.15)", border: "rgba(249, 115, 22, 0.4)", text: "#FF9800" };
      case "night":
        return { bg: "rgba(59, 130, 246, 0.15)", border: "rgba(59, 130, 246, 0.4)", text: "#3B82F6" };
      default:
        return { bg: "rgba(3, 67, 168, 0.15)", border: "rgba(3, 67, 168, 0.4)", text: ACCENT };
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#000a1a", "#000814", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrbs color={ACCENT} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={styles.menuBtn}
        >
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Shifts</Text>
          <Text style={styles.headerSubtitle}>Manage work schedules</Text>
        </View>
      </View>

      {loading ? (
        <View style={[styles.centerContainer, { backgroundColor: "transparent" }]}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading shifts...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Stats Row */}
          <View style={styles.statsRow}>
            <StatCard label="Total Shifts" value={shiftData.length} icon="calendar-multiple" />
            <StatCard label="Active" value={shiftData.length} icon="check-circle" />
            <StatCard label="Employees" value={shiftData.reduce((sum: number, s: any) => sum + s.employees, 0)} icon="account-group" />
          </View>

          {/* Filter Tabs */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Filter by Type</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScroll}
            >
              {filters.map((filter) => (
                <TouchableOpacity
                  key={filter.id}
                  style={[styles.filterTab, selectedFilter === filter.id && styles.filterTabActive]}
                  onPress={() => setSelectedFilter(filter.id)}
                >
                  <MaterialCommunityIcons
                    name={filter.icon as any}
                    size={16}
                    color={selectedFilter === filter.id ? "#FFFFFF" : "#9E9E9E"}
                  />
                  <Text style={[styles.filterTabText, selectedFilter === filter.id && styles.filterTabTextActive]}>
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Shifts List */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shift Schedule</Text>
            {filteredShifts.length > 0 ? (
              <FlatList
                data={filteredShifts}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const colors = ShiftTypeColor(item.type);
                  return (
                    <View style={styles.shiftCard}>
                      <View style={[styles.shiftTypeBadge, { backgroundColor: colors.bg, borderColor: colors.border }]}>
                        <Text style={[styles.shiftTypeText, { color: colors.text }]}>{item.type}</Text>
                      </View>
                      <View style={styles.shiftDetails}>
                        <Text style={styles.shiftName}>{item.name}</Text>
                        <View style={styles.shiftTime}>
                          <MaterialCommunityIcons name="clock-outline" size={14} color={ACCENT} />
                          <Text style={styles.shiftTimeText}>
                            {item.startTime} - {item.endTime}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.shiftEmployees}>
                        <View style={styles.employeeIcon}>
                          <MaterialCommunityIcons name="account-group" size={14} color={ACCENT} />
                        </View>
                        <Text style={styles.employeeCount}>{item.employees}</Text>
                      </View>
                    </View>
                  );
                }}
              />
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="calendar-blank" size={48} color={ACCENT} />
                <Text style={styles.emptyText}>No shifts found</Text>
              </View>
            )}
          </View>

          {/* Add Shift Button */}
          <TouchableOpacity style={styles.addBtn} onPress={() => setAddShiftVisible(true)}>
            <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Create New Shift</Text>
          </TouchableOpacity>
        <Modal visible={addShiftVisible} transparent animationType="fade" onRequestClose={() => setAddShiftVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.addModalCard}>
              <Text style={styles.addModalTitle}>Create Shift</Text>
              {shiftError && <Text style={styles.addModalError}>{shiftError}</Text>}
              <TextInput style={styles.addModalInput} placeholder="Employee Email" placeholderTextColor="#888" value={newEmployeeEmail} onChangeText={setNewEmployeeEmail} autoCapitalize="none" keyboardType="email-address" />
              <TextInput style={styles.addModalInput} placeholder="Employee Name" placeholderTextColor="#888" value={newEmployeeName} onChangeText={setNewEmployeeName} />
              <TextInput style={styles.addModalInput} placeholder="Shift Name" placeholderTextColor="#888" value={newShiftName} onChangeText={setNewShiftName} />
              <TextInput style={styles.addModalInput} placeholder="Date (YYYY-MM-DD)" placeholderTextColor="#888" value={newShiftDate} onChangeText={setNewShiftDate} />
              <TextInput style={styles.addModalInput} placeholder="Start Time (HH:MM)" placeholderTextColor="#888" value={newStartTime} onChangeText={setNewStartTime} />
              <TextInput style={styles.addModalInput} placeholder="End Time (HH:MM)" placeholderTextColor="#888" value={newEndTime} onChangeText={setNewEndTime} />
              <TextInput style={styles.addModalInput} placeholder="Location" placeholderTextColor="#888" value={newLocation} onChangeText={setNewLocation} />
              <View style={styles.addModalBtnRow}>
                <TouchableOpacity style={styles.addModalCancelBtn} onPress={() => setAddShiftVisible(false)} disabled={shiftSubmitting}>
                  <Text style={styles.addModalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.addModalSubmitBtn} onPress={handleCreateShift} disabled={shiftSubmitting}>
                  {shiftSubmitting ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.addModalSubmitText}>Create</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    zIndex: 2,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 12, color: "#9E9E9E", marginTop: 2 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
    padding: 12,
    alignItems: "center",
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(3,67,168,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statValue: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 2 },
  statLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600", textAlign: "center" },
  section: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 12 },
  filterScroll: { gap: 8, paddingRight: 8 },
  filterTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  filterTabActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  filterTabText: { fontSize: 12, fontWeight: "600", color: "#9E9E9E" },
  filterTabTextActive: { color: "#FFFFFF" },
  shiftCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  shiftTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  shiftTypeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  shiftDetails: { flex: 1 },
  shiftName: { fontSize: 14, fontWeight: "600", color: "#FFFFFF", marginBottom: 4 },
  shiftTime: { flexDirection: "row", alignItems: "center", gap: 4 },
  shiftTimeText: { fontSize: 12, color: "#9E9E9E" },
  shiftEmployees: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(3,67,168,0.1)",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  employeeIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(3,67,168,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  employeeCount: { fontSize: 12, fontWeight: "700", color: ACCENT },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: { fontSize: 14, color: "#9E9E9E", marginTop: 12 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: ACCENT,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  addBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 },
  addModalCard: { width: "100%", maxWidth: 400, backgroundColor: "#1A1A1A", borderRadius: 16, padding: 20 },
  addModalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginBottom: 14 },
  addModalError: { color: "#F44336", fontSize: 13, marginBottom: 10 },
  addModalInput: { backgroundColor: "#2A2A2A", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: "#FFFFFF", fontSize: 14, marginBottom: 10 },
  addModalBtnRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 8, gap: 10 },
  addModalCancelBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  addModalCancelText: { color: "#A0A0A0", fontSize: 14, fontWeight: "600" },
  addModalSubmitBtn: { backgroundColor: ACCENT, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, minWidth: 70, alignItems: "center" },
  addModalSubmitText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});

export default HRShiftsScreen;
