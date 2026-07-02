import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, Modal, TextInput, Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchHolidays } from "../../store/slices/holidaySlice";
import * as api from "../../services/api";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#910412";

const HolidaysScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const holidays = useSelector((state: RootState) => state.holiday?.list ?? []);
  const loading = useSelector((state: RootState) => state.holiday?.loading ?? false);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState("public");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (email) dispatch(fetchHolidays(email));
  }, [email]);

  const resetForm = () => { setName(""); setDate(""); setType("public"); };

  const handleCreate = async () => {
    if (!name.trim()) { Alert.alert("Error", "Holiday name is required"); return; }
    if (!date.trim()) { Alert.alert("Error", "Date is required"); return; }
    setSaving(true);
    try {
      await api.createHoliday(email, {
        name: name.trim(),
        date: date.trim(),
        type,
        day: new Date(date).toLocaleDateString("en-US", { weekday: "long" }),
      });
      setShowAdd(false);
      resetForm();
      dispatch(fetchHolidays(email));
      Alert.alert("Success", "Holiday created successfully");
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to create holiday");
    } finally {
      setSaving(false);
    }
  };

  const upcomingCount = holidays.filter((h: any) => new Date(h.date) >= new Date()).length;

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#1a0000", "#120808", "#0D0D0D"]} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={styles.menuBtn}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Holidays</Text>
          <Text style={styles.headerSubtitle}>Manage company holidays</Text>
        </View>
        <View style={styles.badge}><Text style={styles.badgeText}>{holidays.length}</Text></View>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading holidays...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: ACCENT }]}>{holidays.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: "#22C55E" }]}>{upcomingCount}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: "#FBC824" }]}>{holidays.length - upcomingCount}</Text>
              <Text style={styles.statLabel}>Past</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
            <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
              <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add Holiday</Text>
            </LinearGradient>
          </TouchableOpacity>

          {holidays.length > 0 ? (
            <FlatList
              data={[...holidays].sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())}
              keyExtractor={(item: any, i: number) => item.id || i.toString()}
              scrollEnabled={false}
              contentContainerStyle={styles.listContainer}
              renderItem={({ item }: any) => {
                const isPast = new Date(item.date) < new Date();
                return (
                  <View style={styles.card}>
                    <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
                    <View style={styles.cardLeft}>
                      <View style={[styles.cardIcon, { backgroundColor: isPast ? "rgba(255,255,255,0.05)" : "rgba(145,4,18,0.15)" }]}>
                        <MaterialCommunityIcons name="calendar-star" size={20} color={isPast ? "#666" : ACCENT} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.cardName, isPast && { color: "#888" }]}>{item.name}</Text>
                        <Text style={styles.cardDate}>{item.date}{item.day ? ` · ${item.day}` : ""}{item.type ? ` · ${item.type}` : ""}</Text>
                      </View>
                    </View>
                    <View style={[styles.typeBadge, { backgroundColor: isPast ? "rgba(255,255,255,0.05)" : "rgba(145,4,18,0.15)" }]}>
                      <Text style={[styles.typeText, { color: isPast ? "#666" : ACCENT }]}>{isPast ? "Past" : "Upcoming"}</Text>
                    </View>
                  </View>
                );
              }}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            />
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="calendar-star" size={60} color={ACCENT} />
              <Text style={styles.emptyTitle}>No Holidays Yet</Text>
              <Text style={styles.emptyText}>Add company holidays for your team</Text>
            </View>
          )}
        </ScrollView>
      )}

      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Holiday</Text>
              <TouchableOpacity onPress={() => { setShowAdd(false); resetForm(); }}>
                <MaterialCommunityIcons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.fieldLabel}>Holiday Name *</Text>
            <TextInput style={styles.fieldInput} value={name} onChangeText={setName} placeholder="e.g. Christmas Day" placeholderTextColor="#555" />
            <Text style={styles.fieldLabel}>Date * (YYYY-MM-DD)</Text>
            <TextInput style={styles.fieldInput} value={date} onChangeText={setDate} placeholder="e.g. 2026-12-25" placeholderTextColor="#555" />
            <Text style={styles.fieldLabel}>Type</Text>
            <View style={styles.chipRow}>
              {["public", "optional", "restricted", "company"].map((t) => (
                <TouchableOpacity key={t} style={[styles.chip, type === t && styles.chipActive]} onPress={() => setType(t)}>
                  <Text style={[styles.chipText, type === t && styles.chipTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={handleCreate} disabled={saving}>
              <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
                {saving ? <ActivityIndicator color="#FFF" size="small" /> : <><MaterialCommunityIcons name="check" size={18} color="#FFFFFF" /><Text style={styles.addBtnText}>Save Holiday</Text></>}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 16, zIndex: 2 },
  menuBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 11, color: "#9E9E9E", marginTop: 2 },
  badge: { width: 32, height: 32, borderRadius: 16, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center", marginLeft: 12 },
  badgeText: { fontSize: 14, fontWeight: "800", color: "#FFFFFF" },
  scroll: { paddingBottom: 40 },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  statsContainer: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, marginVertical: 20, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(145,4,18,0.2)", paddingVertical: 16 },
  statBox: { flex: 1, alignItems: "center" },
  statNumber: { fontSize: 20, fontWeight: "900", marginBottom: 4 },
  statLabel: { fontSize: 9, color: "#9E9E9E", fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  statDivider: { width: 1, height: 32, backgroundColor: "rgba(255,255,255,0.1)" },
  addBtn: { marginHorizontal: 16, marginBottom: 20, borderRadius: 12, overflow: "hidden" },
  gradientBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  addBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  listContainer: { paddingHorizontal: 16 },
  card: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: "rgba(145,4,18,0.25)", overflow: "hidden" },
  cardLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  cardIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  cardName: { fontSize: 14, fontWeight: "700", color: "#FFFFFF", marginBottom: 4 },
  cardDate: { fontSize: 11, color: "#9E9E9E", fontWeight: "500" },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  typeText: { fontSize: 10, fontWeight: "700" },
  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 13, color: "#9E9E9E", textAlign: "center" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#0D1117", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: "75%", borderWidth: 1, borderColor: "rgba(145,4,18,0.3)" },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  fieldLabel: { fontSize: 12, color: "#9E9E9E", fontWeight: "600", marginBottom: 6, marginTop: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  fieldInput: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", color: "#FFFFFF", paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  chipRow: { flexDirection: "row", gap: 8, marginBottom: 8, flexWrap: "wrap" },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  chipActive: { backgroundColor: "rgba(145,4,18,0.3)", borderColor: ACCENT },
  chipText: { fontSize: 12, color: "#9E9E9E", fontWeight: "500", textTransform: "capitalize" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "700" },
  saveBtn: { marginTop: 16, borderRadius: 12, overflow: "hidden" },
});

export default HolidaysScreen;
