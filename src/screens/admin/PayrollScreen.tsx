import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, TextInput,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { createPayslip, fetchPayslips } from "../../store/slices/payrollSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ACCENT = "#910412";

const formatCurrency = (value: any) => {
  const num = parseFloat(value) || 0;
  return `Rs. ${num.toLocaleString("en-IN")}`;
};

const PayrollScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  
  const payslips = useSelector((state: RootState) => state.payroll?.list ?? []);
  const employees = useSelector((state: RootState) => state.employees?.list ?? []);
  const userEmail = useSelector((state: RootState) => state.auth.user?.email || "");
  const loading = useSelector((state: RootState) => state.payroll?.loading ?? false);

  const totalPayslips = payslips.length;
  const totalGross = payslips.reduce((sum: number, p: any) => sum + (p.grossSalary || 0), 0);
  const netPayout = payslips.reduce((sum: number, p: any) => sum + (p.netSalary || 0), 0);
  const totalTaxAndPf = payslips.reduce((sum: number, p: any) => sum + (p.taxAndPf || 0), 0);

  const [showModal, setShowModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("June");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [basicSalary, setBasicSalary] = useState("");
  const [generating, setGenerating] = useState(false);
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);

  useEffect(() => {
    if (userEmail) {
      dispatch(fetchPayslips(userEmail));
    }
  }, [userEmail, dispatch]);

  const handleGeneratePayslip = async () => {
    if (!selectedEmployee || !basicSalary) {
      alert("Please select employee and enter basic salary");
      return;
    }
    
    setGenerating(true);
    try {
      const payload = {
        employee_email: selectedEmployee,
        month: selectedMonth,
        year: selectedYear,
        basic_salary: parseFloat(basicSalary),
      };
      
      await dispatch(createPayslip(payload)).unwrap();
      alert("✅ Payslip generated successfully!");
      setShowModal(false);
      setBasicSalary("");
      setSelectedEmployee("");
      setSelectedMonth("June");
      dispatch(fetchPayslips(userEmail));
    } catch (error) {
      alert("❌ Failed to generate payslip");
    } finally {
      setGenerating(false);
    }
  };

  const StatCard = ({ label, value, icon, valueColor }: any) => (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>
        <MaterialCommunityIcons name={icon as any} size={20} color={ACCENT} />
      </View>
      <Text style={[styles.statValue, valueColor && { color: valueColor }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#000a1a", "#000814", "#0D0D0D"]} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={styles.menuBtn}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Payroll</Text>
          <Text style={styles.headerSubtitle}>Manage salaries and payslips</Text>
        </View>
      </View>

      {loading ? (
        <View style={[styles.centerContainer, { backgroundColor: "transparent" }]}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading payroll...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.statsRow}>
            <StatCard label="Total Payslips" value={totalPayslips} icon="file-document-outline" />
            <StatCard label="Total Gross" value={formatCurrency(totalGross)} icon="cash-multiple" />
          </View>
          <View style={styles.statsRow}>
            <StatCard label="Net Payout" value={formatCurrency(netPayout)} icon="cash-check" valueColor="#00C853" />
            <StatCard label="Tax + PF" value={formatCurrency(totalTaxAndPf)} icon="bank-outline" valueColor="#FF6F00" />
          </View>

          <TouchableOpacity style={styles.generateBtn} onPress={() => setShowModal(true)}>
            <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
              <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
              <Text style={styles.generateBtnText}>Generate Payslip</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payslips ({totalPayslips})</Text>
            {payslips.length > 0 ? (
              <FlatList
                data={payslips}
                keyExtractor={(item: any, index: number) => item.id || index.toString()}
                scrollEnabled={false}
                renderItem={({ item }: any) => (
                  <View style={styles.entryCard}>
                    <View style={styles.entryLeft}>
                      <View style={styles.entryIconBg}>
                        <Text style={styles.avatarText}>{(item.employeeName || "?").charAt(0).toUpperCase()}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.entryProject}>{item.employeeName}</Text>
                        <Text style={styles.entryDate}>{item.month} {item.year} - {item.department}</Text>
                      </View>
                    </View>
                    <View style={styles.entryRight}>
                      <Text style={styles.entryHours}>{formatCurrency(item.netSalary)}</Text>
                      <View style={[styles.statusBadge, {
                        backgroundColor: item.status === "published" ? "rgba(0,200,83,0.15)" : "rgba(255,100,0,0.15)",
                        borderColor: item.status === "published" ? "rgba(0,200,83,0.4)" : "rgba(255,100,0,0.4)",
                      }]}>
                        <Text style={{ fontSize: 10, fontWeight: "700", color: item.status === "published" ? "#00C853" : "#FF6F00" }}>
                          {item.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              />
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="file-document-outline" size={48} color={ACCENT} />
                <Text style={styles.emptyText}>No payslips found</Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}

      {/* Generate Payslip Modal */}
      {showModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Generate Payslip</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Employee Dropdown */}
              <Text style={styles.label}>Employee</Text>
              <TouchableOpacity 
                style={styles.dropdown}
                onPress={() => setShowEmployeeDropdown(!showEmployeeDropdown)}
              >
                <Text style={styles.dropdownText}>
                  {selectedEmployee ? (employees.find((e: any) => e.email === selectedEmployee) as any)?.full_name || (employees.find((e: any) => e.email === selectedEmployee) as any)?.employee_name || selectedEmployee : "Select Employee"}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={ACCENT} />
              </TouchableOpacity>

              {showEmployeeDropdown && (
                <View style={styles.dropdownList}>
                  {employees.map((emp: any) => (
                    <TouchableOpacity
                      key={emp.email}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setSelectedEmployee(emp.email);
                        setShowEmployeeDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownItemText}>{emp.employee_name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Month Dropdown */}
              <Text style={styles.label}>Month</Text>
              <TouchableOpacity 
                style={styles.dropdown}
                onPress={() => setShowMonthDropdown(!showMonthDropdown)}
              >
                <Text style={styles.dropdownText}>{selectedMonth}</Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={ACCENT} />
              </TouchableOpacity>

              {showMonthDropdown && (
                <View style={styles.dropdownList}>
                  {MONTHS.map((month) => (
                    <TouchableOpacity
                      key={month}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setSelectedMonth(month);
                        setShowMonthDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownItemText}>{month}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Year Input */}
              <Text style={styles.label}>Year</Text>
              <TextInput
                style={styles.input}
                value={selectedYear.toString()}
                onChangeText={(text) => setSelectedYear(parseInt(text) || 2026)}
                keyboardType="number-pad"
                placeholder="2026"
                placeholderTextColor="#666"
              />

              {/* Basic Salary Input */}
              <Text style={styles.label}>Basic Salary</Text>
              <TextInput
                style={styles.input}
                value={basicSalary}
                onChangeText={setBasicSalary}
                keyboardType="number-pad"
                placeholder="Enter basic salary"
                placeholderTextColor="#666"
              />
            </ScrollView>

            {/* Generate Button */}
            <TouchableOpacity
              style={[styles.generateModalBtn, generating && styles.generateBtnDisabled]}
              onPress={handleGeneratePayslip}
              disabled={generating}
            >
              {generating ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
                  <Text style={styles.generateModalBtnText}>Generate Payslip</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 16, zIndex: 2 },
  menuBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 12, color: "#9E9E9E", marginTop: 2 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 12, marginTop: 8 },
  statCard: { flex: 1, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(145,4,18,0.2)", padding: 12, alignItems: "center" },
  statIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(145,4,18,0.15)", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  statValue: { fontSize: 15, fontWeight: "800", color: "#FFFFFF", marginBottom: 2 },
  statLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600", textAlign: "center" },
  generateBtn: { marginBottom: 20, marginTop: 4, borderRadius: 12, overflow: "hidden", elevation: 4 },
  gradientBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  generateBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  section: { backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(145,4,18,0.2)", padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 12 },
  entryCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
  entryLeft: { flexDirection: "row", alignItems: "center", flex: 1, gap: 10 },
  entryIconBg: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(145,4,18,0.15)", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 14, fontWeight: "700", color: ACCENT },
  entryProject: { fontSize: 14, fontWeight: "600", color: "#FFFFFF", marginBottom: 2 },
  entryDate: { fontSize: 11, color: "#9E9E9E" },
  entryRight: { alignItems: "flex-end", gap: 4 },
  entryHours: { fontSize: 13, fontWeight: "800", color: ACCENT },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  emptyState: { alignItems: "center", paddingVertical: 40 },
  emptyText: { fontSize: 14, color: "#9E9E9E", marginTop: 12 },

  // Modal styles
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContent: {
    width: "90%",
    maxHeight: "80%",
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(145,4,18,0.3)",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(145,4,18,0.2)",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 8,
    marginTop: 12,
  },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(145,4,18,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
  },
  dropdownText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  dropdownList: {
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(145,4,18,0.2)",
    marginBottom: 12,
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(145,4,18,0.1)",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#FFFFFF",
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(145,4,18,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#FFFFFF",
    fontSize: 14,
    marginBottom: 12,
  },
  generateModalBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: ACCENT,
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 10,
  },
  generateBtnDisabled: {
    opacity: 0.6,
  },
  generateModalBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});

export default PayrollScreen;



