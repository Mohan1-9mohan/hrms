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
import { fetchProjects, createProjectThunk } from "../../store/slices/projectSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#910412";

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active:     { bg: "rgba(0,200,83,0.15)",   text: "#00C853" },
  completed:  { bg: "rgba(96,165,250,0.15)", text: "#60a5fa" },
  onhold:     { bg: "rgba(255,111,0,0.15)",  text: "#FF6F00" },
  cancelled:  { bg: "rgba(255,50,50,0.15)",  text: "#F44336" },
};

const getStatusColor = (status: string) =>
  STATUS_COLORS[status?.toLowerCase().replace(/\s/g, "")] || STATUS_COLORS.active;

const ProjectsScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const projects = useSelector((state: RootState) => state.project?.list ?? []);
  const loading = useSelector((state: RootState) => state.project?.loading ?? false);

  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");

  // Form
  const [name, setName] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState("Active");
  const [progress, setProgress] = useState("0");
  const [teamInput, setTeamInput] = useState("");

  useEffect(() => { if (email) dispatch(fetchProjects(email)); }, [email]);

  const resetForm = () => {
    setName(""); setDeadline(""); setStatus("Active");
    setProgress("0"); setTeamInput("");
  };

  const handleCreate = async () => {
    if (!name.trim()) { Alert.alert("Error", "Project name is required"); return; }
    if (!deadline.trim()) { Alert.alert("Error", "Deadline is required"); return; }
    setSaving(true);
    try {
      const teamMembers = teamInput.split(",").map((t) => t.trim()).filter(Boolean);
      await dispatch(createProjectThunk({
        email,
        data: {
          name: name.trim(),
          end_date: deadline.trim(),
          status: status,
          progress: parseInt(progress) || 0,
          team_members: teamMembers,
        },
      })).unwrap();
      setShowAdd(false);
      resetForm();
      Alert.alert("Success", "Project created successfully");
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to create project");
    } finally {
      setSaving(false);
    }
  };

  const statuses = ["all", "active", "completed", "onhold"];
  const filtered = filterStatus === "all"
    ? projects
    : projects.filter((p: any) => p.status?.toLowerCase().replace(/\s/g, "") === filterStatus);

  const counts = {
    total: projects.length,
    active: projects.filter((p: any) => p.status?.toLowerCase() === "active").length,
    completed: projects.filter((p: any) => p.status?.toLowerCase() === "completed").length,
  };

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
          <Text style={styles.headerTitle}>Projects</Text>
          <Text style={styles.headerSubtitle}>Manage company projects</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: ACCENT }]}>
          <Text style={styles.countText}>{projects.length}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: ACCENT }]}>{counts.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#00C853" }]}>{counts.active}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#60a5fa" }]}>{counts.completed}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#FBC824" }]}>
            {projects.length > 0 ? Math.round(projects.reduce((s: number, p: any) => s + (p.progress || 0), 0) / projects.length) : 0}%
          </Text>
          <Text style={styles.statLabel}>Avg</Text>
        </View>
      </View>

      {/* Add button */}
      <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
        <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
          <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addBtnText}>New Project</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Status filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {statuses.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.filterPill, filterStatus === s && { backgroundColor: ACCENT, borderColor: ACCENT }]}
            onPress={() => setFilterStatus(s)}
          >
            <Text style={[styles.filterText, filterStatus === s && { color: "#FFFFFF" }]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={ACCENT} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item: any, i) => item.id || i.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }: any) => {
            const sc = getStatusColor(item.status);
            const prog = Math.min(100, Math.max(0, item.progress || 0));
            return (
              <View style={styles.card}>
                <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
                <View style={styles.cardHeader}>
                  <View style={styles.projectIcon}>
                    <MaterialCommunityIcons name="briefcase-outline" size={20} color={ACCENT} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.deadline}>
                      <MaterialCommunityIcons name="calendar" size={11} color="#9E9E9E" /> {item.deadline || "No deadline"}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusText, { color: sc.text }]}>{item.status}</Text>
                  </View>
                </View>

                {/* Progress bar */}
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>Progress</Text>
                    <Text style={[styles.progressPct, { color: prog >= 100 ? "#00C853" : prog >= 50 ? "#FBC824" : ACCENT }]}>{prog}%</Text>
                  </View>
                  <View style={styles.progressBg}>
                    <LinearGradient
                      colors={prog >= 100 ? ["#00C853", "#007c34"] : prog >= 50 ? ["#FBC824", "#e6a800"] : [ACCENT, "#6b0010"]}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={[styles.progressFill, { width: `${prog}%` as any }]}
                    />
                  </View>
                </View>

                {/* Team */}
                {item.team?.length > 0 && (
                  <View style={styles.teamRow}>
                    <MaterialCommunityIcons name="account-group-outline" size={13} color="#9E9E9E" />
                    <Text style={styles.teamText} numberOfLines={1}>
                      {Array.isArray(item.team) ? item.team.join(", ") : item.team}
                    </Text>
                  </View>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="briefcase-outline" size={60} color={ACCENT} />
              <Text style={styles.emptyTitle}>No projects found</Text>
              <Text style={styles.emptyText}>Create your first project</Text>
            </View>
          }
        />
      )}

      {/* Create Modal */}
      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Project</Text>
              <TouchableOpacity onPress={() => { setShowAdd(false); resetForm(); }}>
                <MaterialCommunityIcons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Project Name *</Text>
              <TextInput style={styles.fieldInput} value={name} onChangeText={setName} placeholder="e.g. HRMS Mobile App" placeholderTextColor="#555" />

              <Text style={styles.fieldLabel}>Deadline * (YYYY-MM-DD)</Text>
              <TextInput style={styles.fieldInput} value={deadline} onChangeText={setDeadline} placeholder="e.g. 2026-12-31" placeholderTextColor="#555" />

              <Text style={styles.fieldLabel}>Status</Text>
              <View style={styles.chipRow}>
                {["Active", "On Hold", "Completed", "Cancelled"].map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.chip, status === s && styles.chipActive]}
                    onPress={() => setStatus(s)}
                  >
                    <Text style={[styles.chipText, status === s && styles.chipTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Progress (0-100)</Text>
              <TextInput style={styles.fieldInput} value={progress} onChangeText={setProgress} placeholder="0" placeholderTextColor="#555" keyboardType="numeric" />

              <Text style={styles.fieldLabel}>Team Members (comma separated)</Text>
              <TextInput
                style={styles.fieldInput}
                value={teamInput}
                onChangeText={setTeamInput}
                placeholder="alice@co.com, bob@co.com"
                placeholderTextColor="#555"
              />

              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate} disabled={saving}>
                <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
                  {saving ? <ActivityIndicator color="#FFF" size="small" /> : <><MaterialCommunityIcons name="check" size={18} color="#FFFFFF" /><Text style={styles.addBtnText}>Create Project</Text></>}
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
  filterScroll: { marginBottom: 10, maxHeight: 44 },
  filterPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  filterText: { fontSize: 12, color: "#A0A0A0", fontWeight: "600", textTransform: "capitalize" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, borderColor: "rgba(145,4,18,0.25)", padding: 16, marginBottom: 12, overflow: "hidden" },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  projectIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: "rgba(145,4,18,0.2)", alignItems: "center", justifyContent: "center" },
  name: { fontSize: 15, fontWeight: "700", color: "#FFFFFF", marginBottom: 2 },
  deadline: { fontSize: 11, color: "#9E9E9E" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: "700", textTransform: "capitalize" },
  progressSection: { marginBottom: 10 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  progressLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600" },
  progressPct: { fontSize: 11, fontWeight: "800" },
  progressBg: { height: 6, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  teamRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  teamText: { fontSize: 11, color: "#9E9E9E", flex: 1 },
  empty: { alignItems: "center", paddingVertical: 80 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 13, color: "#9E9E9E" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#0D1117", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: "85%", borderWidth: 1, borderColor: "rgba(145,4,18,0.3)" },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  fieldLabel: { fontSize: 12, color: "#9E9E9E", fontWeight: "600", marginBottom: 6, marginTop: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  fieldInput: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", color: "#FFFFFF", paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  chipRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  chipActive: { backgroundColor: "rgba(145,4,18,0.3)", borderColor: ACCENT },
  chipText: { fontSize: 12, color: "#9E9E9E", fontWeight: "500" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "700" },
  saveBtn: { marginTop: 20, marginBottom: 8, borderRadius: 12, overflow: "hidden" },
});

export default ProjectsScreen;
