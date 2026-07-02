import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Modal, TextInput, Alert, ScrollView,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchPerformanceData, createReviewThunk } from "../../store/slices/performanceSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#910412";

const RATING_COLOR = (r: number) =>
  r >= 4.5 ? "#00C853" : r >= 3.5 ? "#FBC824" : r >= 2.5 ? "#FF6F00" : "#F44336";

const StarRow = ({ rating }: { rating: number }) => (
  <View style={{ flexDirection: "row", gap: 2 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <MaterialCommunityIcons
        key={i}
        name={rating >= i ? "star" : rating >= i - 0.5 ? "star-half-full" : "star-outline"}
        size={14}
        color="#FBC824"
      />
    ))}
  </View>
);

const PerformanceScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const reviews = useSelector((state: RootState) => state.performance?.reviews ?? []);
  const goals = useSelector((state: RootState) => state.performance?.goals ?? []);
  const loading = useSelector((state: RootState) => state.performance?.loading ?? false);

  const [activeTab, setActiveTab] = useState<"reviews" | "goals">("reviews");
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);

  // Review form
  const [empEmail, setEmpEmail] = useState("");
  const [empName, setEmpName] = useState("");
  const [period, setPeriod] = useState("");
  const [reviewType, setReviewType] = useState("annual");
  const [overallRating, setOverallRating] = useState("4");
  const [strengths, setStrengths] = useState("");
  const [improvements, setImprovements] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => { if (email) dispatch(fetchPerformanceData(email)); }, [email]);

  const resetForm = () => {
    setEmpEmail(""); setEmpName(""); setPeriod(""); setReviewType("annual");
    setOverallRating("4"); setStrengths(""); setImprovements(""); setFeedback("");
  };

  const handleCreate = async () => {
    if (!empEmail.trim()) { Alert.alert("Error", "Employee email is required"); return; }
    if (!period.trim()) { Alert.alert("Error", "Review period is required"); return; }
    setSaving(true);
    try {
      await dispatch(createReviewThunk({
        email,
        data: {
          employee_email: empEmail.trim(),
          employee_name: empName.trim(),
          reviewer_email: email,
          review_period: period.trim(),
          review_type: reviewType,
          overall_rating: parseFloat(overallRating) || 4,
          strengths: strengths.trim(),
          areas_of_improvement: improvements.trim(),
          manager_feedback: feedback.trim(),
          status: "completed",
        },
      })).unwrap();
      setShowAdd(false);
      resetForm();
      Alert.alert("Success", "Review submitted successfully");
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to submit review");
    } finally {
      setSaving(false);
    }
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s: number, r: any) => s + (r.overall_rating || 0), 0) / reviews.length).toFixed(1)
    : "—";

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#1a0000", "#120808", "#0D0D0D"]} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity
          onPress={() => { let nav: any = navigation; while (nav) { if (nav.getState?.()?.type === "drawer") { nav.dispatch(DrawerActions.openDrawer()); return; } nav = nav.getParent?.(); } }}
          style={styles.menuBtn}
        >
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Performance</Text>
          <Text style={styles.headerSubtitle}>Reviews, goals & feedback</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: ACCENT }]}>
          <Text style={styles.countText}>{reviews.length}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: ACCENT }]}>{reviews.length}</Text>
          <Text style={styles.statLabel}>Reviews</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#FBC824" }]}>{avgRating}</Text>
          <Text style={styles.statLabel}>Avg Rating</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#60a5fa" }]}>{goals.length}</Text>
          <Text style={styles.statLabel}>Goals</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#00C853" }]}>
            {goals.filter((g: any) => g.status?.toLowerCase() === "completed").length}
          </Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
      </View>

      {/* Add Review button */}
      <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
        <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
          <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addBtnText}>New Review</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(["reviews", "goals"] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, activeTab === t && { backgroundColor: ACCENT, borderColor: ACCENT }]}
            onPress={() => setActiveTab(t)}
          >
            <MaterialCommunityIcons
              name={t === "reviews" ? "chart-line" : "flag-outline"}
              size={14}
              color={activeTab === t ? "#FFFFFF" : "#9E9E9E"}
            />
            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
              {t === "reviews" ? `Reviews (${reviews.length})` : `Goals (${goals.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={ACCENT} /></View>
      ) : activeTab === "reviews" ? (
        <FlatList
          data={reviews}
          keyExtractor={(item: any, i) => item.id || i.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }: any) => {
            const rating = item.overall_rating || 0;
            return (
              <View style={styles.card}>
                <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
                <View style={styles.cardHeader}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{(item.employee_name || item.employee_email || "?").charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.employee_name || item.employee_email || "Unknown"}</Text>
                    <Text style={styles.meta}>{item.review_type || "Review"} · {item.review_period || ""}</Text>
                  </View>
                  <View style={[styles.ratingBadge, { backgroundColor: `${RATING_COLOR(rating)}20` }]}>
                    <Text style={[styles.ratingText, { color: RATING_COLOR(rating) }]}>{rating.toFixed(1)}</Text>
                  </View>
                </View>
                <StarRow rating={rating} />
                {item.strengths ? (
                  <View style={styles.infoRow}>
                    <MaterialCommunityIcons name="thumb-up-outline" size={12} color="#00C853" />
                    <Text style={styles.infoText} numberOfLines={2}>{item.strengths}</Text>
                  </View>
                ) : null}
                {item.areas_of_improvement ? (
                  <View style={styles.infoRow}>
                    <MaterialCommunityIcons name="arrow-up-circle-outline" size={12} color="#FBC824" />
                    <Text style={styles.infoText} numberOfLines={2}>{item.areas_of_improvement}</Text>
                  </View>
                ) : null}
                {item.status ? (
                  <View style={[styles.statusBadge, { backgroundColor: item.status === "completed" ? "rgba(0,200,83,0.15)" : "rgba(255,100,0,0.15)" }]}>
                    <Text style={[styles.statusText, { color: item.status === "completed" ? "#00C853" : "#FF6F00" }]}>{item.status}</Text>
                  </View>
                ) : null}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="chart-line" size={60} color={ACCENT} />
              <Text style={styles.emptyTitle}>No reviews yet</Text>
              <Text style={styles.emptyText}>Create the first performance review</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={goals}
          keyExtractor={(item: any, i) => item.id || i.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }: any) => {
            const prog = Math.min(100, Math.max(0, item.progress || 0));
            const isDone = item.status?.toLowerCase() === "completed";
            return (
              <View style={styles.card}>
                <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
                <View style={styles.cardHeader}>
                  <View style={[styles.goalIcon, { backgroundColor: isDone ? "rgba(0,200,83,0.15)" : "rgba(145,4,18,0.15)" }]}>
                    <MaterialCommunityIcons name={isDone ? "flag-checkered" : "flag-outline"} size={18} color={isDone ? "#00C853" : ACCENT} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.title || "Goal"}</Text>
                    <Text style={styles.meta}>{item.employee_email || ""}{item.due_date ? ` · Due ${item.due_date}` : ""}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: isDone ? "rgba(0,200,83,0.15)" : "rgba(255,100,0,0.15)" }]}>
                    <Text style={[styles.statusText, { color: isDone ? "#00C853" : "#FF6F00" }]}>{item.status || "active"}</Text>
                  </View>
                </View>
                {item.description ? <Text style={styles.goalDesc} numberOfLines={2}>{item.description}</Text> : null}
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>Progress</Text>
                  <Text style={[styles.progressPct, { color: isDone ? "#00C853" : ACCENT }]}>{prog}%</Text>
                </View>
                <View style={styles.progressBg}>
                  <LinearGradient
                    colors={isDone ? ["#00C853", "#007c34"] : [ACCENT, "#6b0010"]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={[styles.progressFill, { width: `${prog}%` as any }]}
                  />
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="flag-outline" size={60} color={ACCENT} />
              <Text style={styles.emptyTitle}>No goals yet</Text>
              <Text style={styles.emptyText}>Goals will appear here</Text>
            </View>
          }
        />
      )}

      {/* Create Review Modal */}
      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Performance Review</Text>
              <TouchableOpacity onPress={() => { setShowAdd(false); resetForm(); }}>
                <MaterialCommunityIcons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Employee Email *</Text>
              <TextInput style={styles.fieldInput} value={empEmail} onChangeText={setEmpEmail} placeholder="employee@company.com" placeholderTextColor="#555" keyboardType="email-address" />

              <Text style={styles.fieldLabel}>Employee Name</Text>
              <TextInput style={styles.fieldInput} value={empName} onChangeText={setEmpName} placeholder="Full name" placeholderTextColor="#555" />

              <Text style={styles.fieldLabel}>Review Period *</Text>
              <TextInput style={styles.fieldInput} value={period} onChangeText={setPeriod} placeholder="e.g. Q2 2026" placeholderTextColor="#555" />

              <Text style={styles.fieldLabel}>Review Type</Text>
              <View style={styles.chipRow}>
                {["annual", "quarterly", "probation", "360"].map((t) => (
                  <TouchableOpacity key={t} style={[styles.chip, reviewType === t && styles.chipActive]} onPress={() => setReviewType(t)}>
                    <Text style={[styles.chipText, reviewType === t && styles.chipTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Overall Rating (1-5)</Text>
              <View style={styles.chipRow}>
                {["1", "2", "3", "4", "4.5", "5"].map((r) => (
                  <TouchableOpacity key={r} style={[styles.chip, overallRating === r && styles.chipActive]} onPress={() => setOverallRating(r)}>
                    <Text style={[styles.chipText, overallRating === r && styles.chipTextActive]}>{r} ★</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Strengths</Text>
              <TextInput style={[styles.fieldInput, { height: 80, textAlignVertical: "top" }]} value={strengths} onChangeText={setStrengths} placeholder="Key strengths..." placeholderTextColor="#555" multiline />

              <Text style={styles.fieldLabel}>Areas of Improvement</Text>
              <TextInput style={[styles.fieldInput, { height: 80, textAlignVertical: "top" }]} value={improvements} onChangeText={setImprovements} placeholder="Areas to improve..." placeholderTextColor="#555" multiline />

              <Text style={styles.fieldLabel}>Manager Feedback</Text>
              <TextInput style={[styles.fieldInput, { height: 80, textAlignVertical: "top" }]} value={feedback} onChangeText={setFeedback} placeholder="Overall feedback..." placeholderTextColor="#555" multiline />

              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate} disabled={saving}>
                <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
                  {saving ? <ActivityIndicator color="#FFF" size="small" /> : <><MaterialCommunityIcons name="check" size={18} color="#FFFFFF" /><Text style={styles.addBtnText}>Submit Review</Text></>}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  statsRow: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, marginBottom: 12, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 14, borderWidth: 1, borderColor: "rgba(145,4,18,0.2)", paddingVertical: 12 },
  statBox: { flex: 1, alignItems: "center" },
  statNum: { fontSize: 18, fontWeight: "900", marginBottom: 2 },
  statLabel: { fontSize: 9, color: "#9E9E9E", fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  statDivider: { width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.1)" },
  addBtn: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12, overflow: "hidden" },
  gradientBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  addBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  tabs: { flexDirection: "row", paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", gap: 6 },
  tabText: { fontSize: 12, fontWeight: "600", color: "#9E9E9E" },
  tabTextActive: { color: "#FFFFFF" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, borderColor: "rgba(145,4,18,0.25)", padding: 14, marginBottom: 12, overflow: "hidden" },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  avatarCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(145,4,18,0.25)", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 16, fontWeight: "800", color: "#f87171" },
  goalIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 14, fontWeight: "700", color: "#FFFFFF", marginBottom: 2 },
  meta: { fontSize: 11, color: "#9E9E9E" },
  ratingBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { fontSize: 13, fontWeight: "800" },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginTop: 8 },
  infoText: { fontSize: 12, color: "#9E9E9E", flex: 1 },
  statusBadge: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: "700", textTransform: "capitalize" },
  goalDesc: { fontSize: 12, color: "#9E9E9E", marginBottom: 10 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginTop: 8, marginBottom: 4 },
  progressLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600" },
  progressPct: { fontSize: 11, fontWeight: "800" },
  progressBg: { height: 6, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  empty: { alignItems: "center", paddingVertical: 80 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 13, color: "#9E9E9E" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#0D1117", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: "90%", borderWidth: 1, borderColor: "rgba(145,4,18,0.3)" },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  fieldLabel: { fontSize: 12, color: "#9E9E9E", fontWeight: "600", marginBottom: 6, marginTop: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  fieldInput: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", color: "#FFFFFF", paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  chipRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  chipActive: { backgroundColor: "rgba(145,4,18,0.3)", borderColor: ACCENT },
  chipText: { fontSize: 12, color: "#9E9E9E", fontWeight: "500" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "700" },
  saveBtn: { marginTop: 20, marginBottom: 8, borderRadius: 12, overflow: "hidden" },
});

export default PerformanceScreen;
