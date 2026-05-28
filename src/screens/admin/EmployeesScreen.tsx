import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ScrollView } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { RootState } from "../../store";
import { addEmployee } from "../../store/slices/employeeSlice";
import { Employee } from "../../types";

const EmployeesScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const employees = useSelector((state: RootState) => state.employees.list);
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase()) ||
      e.role.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (status: string) => {
    if (status === "Active") return ADMIN_THEME.success;
    if (status === "On Leave") return ADMIN_THEME.warning;
    return ADMIN_THEME.danger;
  };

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
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Employees</Text>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search by name, role, department..."
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 80 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelectedEmployee(item)}>
            <View style={[styles.avatar, { backgroundColor: ADMIN_THEME.light }]}>
              <Text style={[styles.avatarText, { color: ADMIN_THEME.primary }]}>{item.avatar}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.role} • {item.department}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: statusColor(item.status) + "22" }]}>
              <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>{item.status}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={[styles.fab, { backgroundColor: ADMIN_THEME.primary }]} onPress={handleAdd}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
      {selectedEmployee && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <View style={[styles.avatarLarge, { backgroundColor: ADMIN_THEME.light }]}>
                <Text style={[styles.avatarText, { color: ADMIN_THEME.primary, fontSize: 28 }]}>{selectedEmployee.avatar}</Text>
              </View>
              <Text style={styles.modalName}>{selectedEmployee.name}</Text>
              <Text style={styles.modalRole}>{selectedEmployee.role}</Text>
              <Text style={styles.modalField}>Department: {selectedEmployee.department}</Text>
              <Text style={styles.modalField}>Email: {selectedEmployee.email}</Text>
              <Text style={styles.modalField}>Phone: {selectedEmployee.phone}</Text>
              <Text style={styles.modalField}>Joined: {selectedEmployee.joinDate}</Text>
              <Text style={styles.modalField}>Status: {selectedEmployee.status}</Text>
            </ScrollView>
            <TouchableOpacity style={[styles.closeBtn, { backgroundColor: ADMIN_THEME.primary }]} onPress={() => setSelectedEmployee(null)}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, backgroundColor: "#FFFFFF" },
  menuBtn: { fontSize: 22, marginRight: 12 },
  title: { fontSize: 20, fontWeight: "bold", color: "#212121" },
  search: { margin: 16, backgroundColor: "#FFFFFF", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: "#E0E0E0" },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", marginHorizontal: 16, marginBottom: 8, padding: 12, borderRadius: 8, elevation: 2 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginRight: 12 },
  avatarLarge: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: 12 },
  avatarText: { fontWeight: "bold", fontSize: 14 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: "bold", color: "#212121" },
  meta: { fontSize: 12, color: "#757575", marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  fab: { position: "absolute", right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", elevation: 4 },
  fabText: { color: "#FFFFFF", fontSize: 28, fontWeight: "bold" },
  modalOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 24 },
  modalCard: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 20, maxHeight: "80%" },
  modalName: { fontSize: 20, fontWeight: "bold", textAlign: "center", color: "#212121" },
  modalRole: { fontSize: 14, textAlign: "center", color: "#757575", marginBottom: 12 },
  modalField: { fontSize: 13, color: "#424242", marginVertical: 4 },
  closeBtn: { marginTop: 16, padding: 12, borderRadius: 8, alignItems: "center" },
  closeBtnText: { color: "#FFFFFF", fontWeight: "bold" },
});

export default EmployeesScreen;
