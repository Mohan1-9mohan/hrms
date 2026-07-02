import React, { useState, useMemo } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, TextInput, Dimensions, Modal,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { createEmployeeThunk } from "../../store/slices/employeeSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";

const ACCENT = "#0343a8";
const { width } = Dimensions.get("window");

const HREmployeesScreen = () => {
  const navigation = useNavigation<any>();
  const employees = useSelector((state: RootState) => state.employees?.list ?? []);
  const loading = useSelector((state: RootState) => state.employees?.loading ?? false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const dispatch = useDispatch<AppDispatch>();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newDepartment, setNewDepartment] = useState("");
  const [newDesignation, setNewDesignation] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState("employee");
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const handleCreateEmployee = async () => {
    if (!newName || !newEmail || !newDepartment || !newDesignation || !newPhone) {
      setAddError("Please fill in all fields");
      return;
    }
    setAddSubmitting(true);
    setAddError(null);
    try {
      await dispatch(
        createEmployeeThunk({
          email: newEmail,
          data: {
            full_name: newName,
            email: newEmail,
            role: newRole,
            department: newDepartment,
            designation: newDesignation,
            phone: newPhone,
            location: "",
            work_mode: "onsite",
          },
        })
      ).unwrap();
      setAddModalVisible(false);
      setNewName(""); setNewEmail(""); setNewDepartment("");
      setNewDesignation(""); setNewPhone(""); setNewRole("employee");
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Failed to add employee");
    } finally {
      setAddSubmitting(false);
    }
  };

  // Extract departments from employees
  const departments = useMemo(() => {
    const depts = new Set(employees.map((e: any) => e.department || "HR"));
    return ["all", ...Array.from(depts)];
  }, [employees]);

  // Filter and sort employees
  const filteredEmployees = useMemo(() => {
    let result = employees.filter((emp: any) => {
      const matchesSearch =
        emp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.id?.toString().includes(searchQuery);

      const matchesDept = selectedDept === "all" || emp.department === selectedDept;
      return matchesSearch && matchesDept;
    });

    // Sort
    result.sort((a: any, b: any) => {
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      if (sortBy === "dept") return (a.department || "").localeCompare(b.department || "");
      if (sortBy === "status") return (a.status || "").localeCompare(b.status || "");
      return 0;
    });

    return result;
  }, [employees, searchQuery, selectedDept, sortBy]);

  const deptColors: Record<string, { bg: string; text: string }> = {
    "HR": { bg: "rgba(34, 197, 94, 0.2)", text: "#22C55E" },
    "IT": { bg: "rgba(59, 130, 246, 0.2)", text: "#3B82F6" },
    "Finance": { bg: "rgba(251, 191, 36, 0.2)", text: "#FBC824" },
    "Admin": { bg: "rgba(168, 85, 247, 0.2)", text: "#A855F7" },
    "Operations": { bg: "rgba(249, 115, 22, 0.2)", text: "#F97316" },
  };

  const getDeptColor = (dept: string) => {
    return deptColors[dept] || { bg: "rgba(3, 67, 168, 0.2)", text: ACCENT };
  };

  const EmployeeCard = ({ employee }: any) => {
    const initials = (employee.name || "?")
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    
    const deptColor = getDeptColor(employee.department || "HR");
    const isActive = employee.status?.toLowerCase() === "active";

    return (
      <TouchableOpacity style={styles.employeeCard} activeOpacity={0.7}>
        <LinearGradient
          colors={["rgba(3,67,168,0.08)", "rgba(3,67,168,0.03)"]}
          style={StyleSheet.absoluteFill}
        />

        {/* Left - Avatar & Basic Info */}
        <View style={styles.empLeft}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            {isActive && <View style={styles.activeDot} />}
          </View>

          <View style={styles.empInfo}>
            <Text style={styles.empName} numberOfLines={1}>
              {employee.name}
            </Text>
            <Text style={styles.empEmail} numberOfLines={1}>
              {employee.email}
            </Text>
            <View style={styles.empMeta}>
              <View style={[styles.deptBadge, { backgroundColor: deptColor.bg }]}>
                <Text style={[styles.deptText, { color: deptColor.text }]}>
                  {employee.department || "HR"}
                </Text>
              </View>
              <Text style={styles.empId}>ID: {employee.id}</Text>
            </View>
          </View>
        </View>

        {/* Right - Status & Role */}
        <View style={styles.empRight}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: isActive
                  ? "rgba(34, 197, 94, 0.2)"
                  : "rgba(239, 68, 68, 0.2)",
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: isActive ? "#22C55E" : "#EF4444",
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: isActive ? "#22C55E" : "#EF4444",
                },
              ]}
            >
              {employee.status || "Active"}
            </Text>
          </View>
          <Text style={styles.empRole} numberOfLines={1}>
            {employee.role || "Employee"}
          </Text>
        </View>
      </TouchableOpacity>
    );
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
          onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}
          style={styles.menuBtn}
        >
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Employees</Text>
          <Text style={styles.headerSubtitle}>
            {filteredEmployees.length} total
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{filteredEmployees.length}</Text>
        </View>
      </View>

      {loading ? (
        <View style={[styles.centerContainer, { backgroundColor: "transparent" }]}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading employees...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Stats Bar */}
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {employees.filter((e: any) => e.status?.toLowerCase() === "active").length}
              </Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {new Set(employees.map((e: any) => e.department)).size}
              </Text>
              <Text style={styles.statLabel}>Departments</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{employees.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <MaterialCommunityIcons
              name="magnify"
              size={20}
              color="#9E9E9E"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, email, or ID..."
              placeholderTextColor="#666666"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <MaterialCommunityIcons
                  name="close-circle"
                  size={20}
                  color={ACCENT}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Filter & Sort Controls */}
          <View style={styles.controlsRow}>
            {/* Department Filter */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.deptFilterScroll}
            >
              {departments.map((dept) => (
                <TouchableOpacity
                  key={dept}
                  style={[
                    styles.filterChip,
                    selectedDept === dept && styles.filterChipActive,
                  ]}
                  onPress={() => setSelectedDept(dept)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedDept === dept && styles.filterChipTextActive,
                    ]}
                  >
                    {dept === "all" ? "All Depts" : dept}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Sort Options */}
          <View style={styles.sortContainer}>
            <Text style={styles.sortLabel}>Sort by:</Text>
            <View style={styles.sortButtons}>
              {["name", "dept", "status"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.sortBtn,
                    sortBy === option && styles.sortBtnActive,
                  ]}
                  onPress={() => setSortBy(option)}
                >
                  <Text
                    style={[
                      styles.sortBtnText,
                      sortBy === option && styles.sortBtnTextActive,
                    ]}
                  >
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Employees List */}
          {filteredEmployees.length > 0 ? (
            <View style={styles.listContainer}>
              <FlatList
                data={filteredEmployees}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => <EmployeeCard employee={item} />}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
              />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="account-search-outline"
                size={60}
                color={ACCENT}
              />
              <Text style={styles.emptyTitle}>No Employees Found</Text>
              <Text style={styles.emptyText}>
                Try adjusting your search or {"\n"} filter criteria
              </Text>
            </View>
          )}

          {/* Add Employee Button */}
          <TouchableOpacity style={styles.addEmpBtn} onPress={() => setAddModalVisible(true)}>
            <LinearGradient
              colors={[ACCENT, "#0550c8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBtn}
            >
              <MaterialCommunityIcons
                name="plus-circle"
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.addEmpBtnText}>Add Employee</Text>
            </LinearGradient>
          </TouchableOpacity>
        <Modal visible={addModalVisible} transparent animationType="fade" onRequestClose={() => setAddModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.addModalCard}>
              <Text style={styles.addModalTitle}>Add Employee</Text>
              {addError && <Text style={styles.addModalError}>{addError}</Text>}
              <TextInput style={styles.addModalInput} placeholder="Full Name" placeholderTextColor="#888" value={newName} onChangeText={setNewName} />
              <TextInput style={styles.addModalInput} placeholder="Email" placeholderTextColor="#888" value={newEmail} onChangeText={setNewEmail} autoCapitalize="none" keyboardType="email-address" />
              <TextInput style={styles.addModalInput} placeholder="Department" placeholderTextColor="#888" value={newDepartment} onChangeText={setNewDepartment} />
              <TextInput style={styles.addModalInput} placeholder="Designation" placeholderTextColor="#888" value={newDesignation} onChangeText={setNewDesignation} />
              <TextInput style={styles.addModalInput} placeholder="Phone" placeholderTextColor="#888" value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" />
              <View style={styles.addModalBtnRow}>
                <TouchableOpacity style={styles.addModalCancelBtn} onPress={() => setAddModalVisible(false)} disabled={addSubmitting}>
                  <Text style={styles.addModalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.addModalSubmitBtn} onPress={handleCreateEmployee} disabled={addSubmitting}>
                  {addSubmitting ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.addModalSubmitText}>Add</Text>}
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
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 12, color: "#9E9E9E", marginTop: 2 },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  badgeText: { fontSize: 14, fontWeight: "800", color: "#FFFFFF" },
  scroll: { paddingBottom: 40 },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // Stats
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 20,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
    paddingVertical: 16,
  },
  statBox: { flex: 1, alignItems: "center" },
  statNumber: { fontSize: 20, fontWeight: "900", color: ACCENT, marginBottom: 4 },
  statLabel: {
    fontSize: 10,
    color: "#9E9E9E",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.1)",
  },

  // Search
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
    paddingVertical: 12,
    fontWeight: "500",
  },

  // Controls
  controlsRow: { marginBottom: 16 },
  deptFilterScroll: { paddingHorizontal: 16, gap: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  filterChipActive: {
    backgroundColor: `${ACCENT}25`,
    borderColor: ACCENT,
  },
  filterChipText: { fontSize: 12, fontWeight: "600", color: "#9E9E9E" },
  filterChipTextActive: { color: ACCENT, fontWeight: "700" },

  // Sort
  sortContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sortLabel: { fontSize: 12, color: "#9E9E9E", fontWeight: "600" },
  sortButtons: { flexDirection: "row", gap: 6, flex: 1 },
  sortBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
  },
  sortBtnActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  sortBtnText: { fontSize: 11, fontWeight: "600", color: "#9E9E9E" },
  sortBtnTextActive: { color: "#FFFFFF" },

  // List
  listContainer: { paddingHorizontal: 16 },
  employeeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.25)",
    overflow: "hidden",
  },
  empLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  avatarWrapper: { position: "relative" },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  activeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: "#0D0D0D",
    position: "absolute",
    bottom: 0,
    right: 0,
  },
  empInfo: { flex: 1 },
  empName: { fontSize: 13, fontWeight: "700", color: "#FFFFFF", marginBottom: 3 },
  empEmail: { fontSize: 11, color: "#9E9E9E", marginBottom: 4 },
  empMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  deptBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  deptText: { fontSize: 9, fontWeight: "700" },
  empId: { fontSize: 9, color: "#9E9E9E" },
  empRight: { alignItems: "flex-end", gap: 6 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: "700" },
  empRole: { fontSize: 10, color: "#9E9E9E", fontWeight: "500" },
  separator: { height: 8 },

  // Empty
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: "#9E9E9E",
    textAlign: "center",
    lineHeight: 18,
  },

  // Button
  addEmpBtn: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 20,
    overflow: "hidden",
    borderRadius: 12,
  },
  gradientBtn: {
    flexDirection: "row", 

    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  addEmpBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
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

export default HREmployeesScreen;