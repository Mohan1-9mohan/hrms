import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, Modal, TextInput,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchPerformanceData, createReviewThunk } from "../../store/slices/performanceSlice";
import { fetchEmployees } from "../../store/slices/employeeSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";

const ACCENT = "#0343a8";

const StarRow = ({ rating, size = 14 }: { rating: number; size?: number }) => (
  <View style={{ flexDirection: "row" }}>
    {[1, 2, 3, 4, 5].map((n) => (
      <MaterialCommunityIcons
        key={n}
        name={n <= Math.round(rating) ? "star" : "star-outline"}
        size={size}
        color="#FBC824"
        style={{ marginRight: 1 }}
      />
    ))}
  </View>
);

const EmployeePicker = ({ visible, employees, onSelect, onClose }: any) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalOverlay}>
      <View style={[styles.addModalCard, { maxHeight: "70%" }]}>
        <Text style={styles.addModalTitle}>Select employee</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {employees.map((e: any) => (
            <TouchableOpacity key={e.email} style={styles.employeeRow} onPress={() => onSelect(e)}>
              <View style={styles.employeeAvatar}>
                <Text style={styles.employeeAvatarText}>{(e.name || "?").charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.employeeName}>{e.name}</Text>
                <Text style={styles.employeeEmail}>{e.email}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity style={styles.addModalCancelBtn} onPress={onClose}>
          <Text style={styles.addModalCancelText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const RatingRow = ({ label, value, onChange }: any) => (
  <View style={styles.ratingRow}>
    <Text style={styles.ratingLabel}>{label}</Text>
    <View style={{ flexDirection: "row" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <TouchableOpacity key={n} onPress={() => onChange(n)}>
          <MaterialCommunityIcons
            name={n <= value ? "star" : "star-outline"}
            size={22}
            color="#FBC824"
            style={{ marginHorizontal: 2 }}
          />
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

const HRPerformanceScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();

  const currentUser = useSelector((state: RootState) => state.auth.user);
  const email = currentUser?.email ?? "";

  const perfState = useSelector((state: RootState) => (state as any).performance);
  const reviews: any[] = perfState?.reviews ?? [];
  const goals: any[] = perfState?.goals ?? [];
  const loading: boolean = perfState?.loading ?? false;

  const employees = useSelector((state: RootState) => state.employees?.list ?? []);

  useEffect(() => {
    if (email) {
      dispatch(fetchPerformanceData(email));
      dispatch(fetchEmployees(email));
    }
  }, [email]);

  const [startVisible, setStartVisible] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [reviewPeriod, setReviewPeriod] = useState("Q2 2026");
  const [reviewType, setReviewType] = useState("quarterly");
  const [overallRating, setOverallRating] = useState(0);
  const [technicalRating, setTechnicalRating] = useState(0);
  const [communicationRating, setCommunicationRating] = useState(0);
  const [teamworkRating, setTeamworkRating] = useState(0);
  const [leadershipRating, setLeadershipRating] = useState(0);
  const [strengths, setStrengths] = useState("");
  const [areasOfImprovement, setAreasOfImprovement] = useState("");
  const [managerFeedback, setManagerFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setSelectedEmployee(null);
    setReviewPeriod("Q2 2026");
    setReviewType("quarterly");
    setOverallRating(0);
    setTechnicalRating(0);
    setCommunicationRating(0);
    setTeamworkRating(0);
    setLeadershipRating(0);
    setStrengths("");
    setAreasOfImprovement("");
    setManagerFeedback("");
    setFormError(null);
  };

  const handleStartReview = async () => {
    if (!selectedEmployee) { setFormError("Please select an employee"); return; }
    if (!overallRating) { setFormError("Please give an overall rating"); return; }
    setSubmitting(true);
    setFormError(null);
    try {
      await dispatch(createReviewThunk({
        email,
        data: {
          employee_email: selectedEmployee.email,
          employee_name: selectedEmployee.name,
          reviewer_email: email,
          reviewer_name: currentUser?.name || "HR User",
          review_period: reviewPeriod,
          review_type: reviewType,
          due_date: "",
          overall_rating: overallRating,
          technical_rating: technicalRating,
          communication_rating: communicationRating,
          teamwork_rating: teamworkRating,
          leadership_rating: leadershipRating,
          strengths,
          areas_of_improvement: areasOfImprovement,
          manager_feedback: managerFeedback,
          status: "self_assessment_pending",
        },
      })).unwrap();
      setStartVisible(false);
      resetForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to start review");
    } finally {
      setSubmitting(false);
    }
  };

  const totalReviews = reviews.length;
  const inProgress = reviews.filter((r: any) =>
    ["self_assessment_pending", "in_progress", "pending"].includes((r.status || "").toLowerCase())
  ).length;
  const completed = reviews.filter((r: any) => (r.status || "").toLowerCase() === "completed").length;
  const activeGoals = goals.filter((g: any) => (g.status || "").toLowerCase() !== "completed").length;

  const statusLabel = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "self_assessment_pending") return "Self assessment due";
    if (s === "completed") return "Completed";
    if (s === "in_progress") return "In progress";
    return status || "Pending";
  };

  const statusColor = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "completed") return { bg: "rgba(34,197,94,0.15)", text: "#22C55E" };
    if (s === "self_assessment_pending") return { bg: "rgba(251,200,36,0.15)", text: "#FBC824" };
    return { bg: "rgba(3,67,168,0.15)", text: ACCENT };
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#000a1a", "#000814", "#0D0D0D"]} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={styles.menuBtn}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Performance</Text>
          <Text style={styles.headerSubtitle}>Reviews, goals and feedback</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading performance data...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{totalReviews}</Text>
              <Text style={styles.statLabel}>Total reviews</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: "rgba(251,200,36,0.1)", borderColor: "rgba(251,200,36,0.3)" }]}>
              <Text style={[styles.statValue, { color: "#FBC824" }]}>{inProgress}</Text>
              <Text style={styles.statLabel}>In progress</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: "rgba(34,197,94,0.1)", borderColor: "rgba(34,197,94,0.3)" }]}>
              <Text style={[styles.statValue, { color: "#22C55E" }]}>{completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{activeGoals}</Text>
              <Text style={styles.statLabel}>Active goals</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.startBtn} onPress={() => setStartVisible(true)}>
            <LinearGradient colors={[ACCENT, "#0550c8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
              <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
              <Text style={styles.startBtnText}>Start review</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Reviews ({totalReviews})</Text>
            {reviews.length > 0 ? (
              <FlatList
                data={reviews}
                keyExtractor={(item: any, index: number) => item.id || index.toString()}
                scrollEnabled={false}
                renderItem={({ item }: any) => {
                  const colors = statusColor(item.status);
                  return (
                    <View style={styles.reviewCard}>
                      <View style={styles.reviewTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.reviewName}>{item.employee_name}</Text>
                          <Text style={styles.reviewMeta}>{item.review_period} . {item.review_type}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
                          <Text style={[styles.statusText, { color: colors.text }]}>{statusLabel(item.status)}</Text>
                        </View>
                      </View>
                      <View style={styles.reviewBottom}>
                        <StarRow rating={item.overall_rating || 0} />
                        <Text style={styles.ratingNum}>{item.overall_rating || 0}/5 overall</Text>
                      </View>
                    </View>
                  );
                }}
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              />
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="chart-line" size={48} color={ACCENT} />
                <Text style={styles.emptyText}>No reviews yet</Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}

      <Modal visible={startVisible} transparent animationType="fade" onRequestClose={() => setStartVisible(false)}>
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 40 }}>
            <View style={styles.addModalCard}>
              <Text style={styles.addModalTitle}>Start performance review</Text>
              {formError && <Text style={styles.addModalError}>{formError}</Text>}

              <Text style={styles.fieldLabel}>Employee *</Text>
              <TouchableOpacity style={styles.selectBox} onPress={() => setPickerVisible(true)}>
                <Text style={selectedEmployee ? styles.selectBoxText : styles.selectBoxPlaceholder}>
                  {selectedEmployee ? selectedEmployee.name : "Select employee"}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={18} color="#9E9E9E" />
              </TouchableOpacity>

              <Text style={styles.fieldLabel}>Review period</Text>
              <TextInput style={styles.addModalInput} value={reviewPeriod} onChangeText={setReviewPeriod} placeholder="e.g. Q2 2026" placeholderTextColor="#888" />

              <Text style={styles.fieldLabel}>Review type</Text>
              <View style={styles.row}>
                {["quarterly", "annual", "probation"].map((t) => (
                  <TouchableOpacity key={t} style={[styles.chip, reviewType === t && styles.chipActive]} onPress={() => setReviewType(t)}>
                    <Text style={[styles.chipText, reviewType === t && styles.chipTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <RatingRow label="Overall" value={overallRating} onChange={setOverallRating} />
              <RatingRow label="Technical" value={technicalRating} onChange={setTechnicalRating} />
              <RatingRow label="Communication" value={communicationRating} onChange={setCommunicationRating} />
              <RatingRow label="Teamwork" value={teamworkRating} onChange={setTeamworkRating} />
              <RatingRow label="Leadership" value={leadershipRating} onChange={setLeadershipRating} />

              <Text style={styles.fieldLabel}>Strengths</Text>
              <TextInput style={styles.addModalInput} value={strengths} onChangeText={setStrengths} placeholder="What did this employee do well?" placeholderTextColor="#888" multiline />

              <Text style={styles.fieldLabel}>Areas of improvement</Text>
              <TextInput style={styles.addModalInput} value={areasOfImprovement} onChangeText={setAreasOfImprovement} placeholder="What can be improved?" placeholderTextColor="#888" multiline />

              <Text style={styles.fieldLabel}>Manager feedback</Text>
              <TextInput style={styles.addModalInput} value={managerFeedback} onChangeText={setManagerFeedback} placeholder="Overall feedback and development suggestions..." placeholderTextColor="#888" multiline />

              <View style={styles.addModalBtnRow}>
                <TouchableOpacity style={styles.addModalCancelBtn} onPress={() => { setStartVisible(false); resetForm(); }} disabled={submitting}>
                  <Text style={styles.addModalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.addModalSubmitBtn} onPress={handleStartReview} disabled={submitting}>
                  {submitting ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.addModalSubmitText}>Start review</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <EmployeePicker
        visible={pickerVisible}
        employees={employees}
        onClose={() => setPickerVisible(false)}
        onSelect={(e: any) => { setSelectedEmployee(e); setPickerVisible(false); }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 48, paddingBottom: 16, zIndex: 2 },
  menuBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 11, color: "#9E9E9E", marginTop: 2 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 12, marginTop: 8 },
  statCard: { flex: 1, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(3,67,168,0.2)", padding: 16, alignItems: "center" },
  statValue: { fontSize: 26, fontWeight: "900", color: "#FFFFFF", marginBottom: 4 },
  statLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600", textAlign: "center" },
  startBtn: { marginVertical: 16, borderRadius: 12, overflow: "hidden" },
  gradientBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  startBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  section: { backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(3,67,168,0.2)", padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 12 },
  reviewCard: { backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: 14 },
  reviewTop: { flexDirection: "row", alignItems: "flex-start", marginBottom: 10 },
  reviewName: { fontSize: 14, fontWeight: "700", color: "#FFFFFF", marginBottom: 2 },
  reviewMeta: { fontSize: 11, color: "#9E9E9E" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: "700" },
  reviewBottom: { flexDirection: "row", alignItems: "center", gap: 8 },
  ratingNum: { fontSize: 11, color: "#9E9E9E", fontWeight: "600" },
  emptyState: { alignItems: "center", paddingVertical: 40 },
  emptyText: { fontSize: 14, color: "#9E9E9E", marginTop: 12 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)" },
  addModalCard: { backgroundColor: "#0D1117", borderRadius: 16, borderWidth: 1, borderColor: "rgba(3,67,168,0.3)", padding: 20 },
  addModalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginBottom: 16 },
  addModalError: { fontSize: 13, color: "#EF4444", marginBottom: 12 },
  fieldLabel: { fontSize: 12, color: "#9E9E9E", fontWeight: "600", marginBottom: 6, marginTop: 4, textTransform: "uppercase", letterSpacing: 0.5 },
  addModalInput: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", color: "#FFFFFF", paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, marginBottom: 8 },
  selectBox: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8 },
  selectBoxText: { color: "#FFFFFF", fontSize: 14 },
  selectBoxPlaceholder: { color: "#888", fontSize: 14 },
  row: { flexDirection: "row", gap: 8, marginBottom: 8, flexWrap: "wrap" },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  chipActive: { backgroundColor: "rgba(3,67,168,0.3)", borderColor: ACCENT },
  chipText: { fontSize: 12, color: "#9E9E9E", fontWeight: "500", textTransform: "capitalize" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "700" },
  ratingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  ratingLabel: { fontSize: 13, color: "#FFFFFF", fontWeight: "600" },
  addModalBtnRow: { flexDirection: "row", gap: 12, marginTop: 12 },
  addModalCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", alignItems: "center" },
  addModalCancelText: { color: "#9E9E9E", fontSize: 14, fontWeight: "600" },
  addModalSubmitBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: "#0343a8", alignItems: "center" },
  addModalSubmitText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  employeeRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
  employeeAvatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(3,67,168,0.2)", alignItems: "center", justifyContent: "center" },
  employeeAvatarText: { color: ACCENT, fontWeight: "700", fontSize: 13 },
  employeeName: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
  employeeEmail: { color: "#9E9E9E", fontSize: 11 },
});

export default HRPerformanceScreen;
