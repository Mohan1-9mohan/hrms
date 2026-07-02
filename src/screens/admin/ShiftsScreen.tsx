import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch, shallowEqual } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { createShiftThunk } from "../../store/slices/shiftSlice";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { ShiftAssignment } from "../../types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const ACCENT = "#910412";

const ShiftsScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const shifts = useSelector((state: RootState) => state.shift?.list ?? [], shallowEqual);
  const morning = shifts.filter((s) => s.shiftType === "Morning");
  const evening = shifts.filter((s) => s.shiftType === "Evening");
  const night = shifts.filter((s) => s.shiftType === "Night");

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

  const renderSection = (title: string, items: ShiftAssignment[], color: string) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
      {items.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.name}>{item.employeeName}</Text>
          <Text style={styles.time}>{item.startTime} - {item.endTime}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#120808", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Shifts</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 100, zIndex: 2, paddingHorizontal: 0 }} showsVerticalScrollIndicator={false}>
        {renderSection("Morning Shift", morning, "#00C853")}
        {renderSection("Evening Shift", evening, "#FF6F00")}
        {renderSection("Night Shift", night, "#90caf9")}

        <TouchableOpacity style={styles.addBtn} onPress={() => setAddShiftVisible(true)}>
          <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Create New Shift</Text>
        </TouchableOpacity>
      </ScrollView>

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
  section: { margin: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    marginBottom: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  name: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  time: { fontSize: 12, color: "#A0A0A0", marginTop: 4 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: ACCENT,
    paddingVertical: 14,
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 8,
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

export default ShiftsScreen;