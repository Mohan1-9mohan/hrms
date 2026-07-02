import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, Modal, TextInput, KeyboardAvoidingView, Platform,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchAssets } from "../../store/slices/assetSlice";
import * as api from "../../services/api";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import ThemedAlert, { ThemedAlertType } from "../../components/ThemedAlert";

const ACCENT = "#910412";
const CATEGORIES = ["laptop", "desktop", "monitor", "phone", "tablet", "printer", "other"];
const CONDITIONS = ["good", "fair", "poor"];

const Field = ({ label, value, onChangeText, placeholder, keyboardType }: any) => (
  <View style={styles.fieldWrap}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={styles.fieldInput}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder || ""}
      placeholderTextColor="#555"
      keyboardType={keyboardType || "default"}
    />
  </View>
);

const Picker = ({ label, value, options, onSelect }: any) => (
  <View style={styles.fieldWrap}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
      {options.map((o: string) => (
        <TouchableOpacity key={o} onPress={() => onSelect(o)} style={[styles.chip, value === o && styles.chipActive]}>
          <Text style={[styles.chipText, value === o && styles.chipTextActive]}>{o}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);

const AssetsScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const assetState = useSelector((state: RootState) => (state as any).assets);
  const assets: any[] = assetState?.assets ?? [];
  const warehouseItems: any[] = assetState?.warehouseItems ?? [];
  const loading: boolean = assetState?.loading ?? false;

  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState<{ visible: boolean; type: ThemedAlertType; title: string; message?: string }>({ visible: false, type: "info", title: "" });
  const showAlert = (type: ThemedAlertType, title: string, message?: string) => setAlertState({ visible: true, type, title, message });
  const [form, setForm] = useState({
    name: "", asset_tag: "", quantity: "1", category: "laptop",
    brand: "", model: "", serial_number: "", condition: "good",
    purchase_date: "", warranty_expiry: "", purchase_cost: "",
    warehouse_location: "Main Warehouse", warehouse_bin: "", notes: "",
  });

  useEffect(() => {
    if (email) dispatch(fetchAssets(email));
  }, [email]);

  const totalAssets = assets.length;
  const availableAssets = assets.filter((a: any) => (a.status || "").toLowerCase() === "available").length;
  const assignedAssets = assets.filter((a: any) => (a.status || "").toLowerCase() === "assigned").length;
  const inRepairAssets = assets.filter((a: any) => ["in repair", "repair"].includes((a.status || "").toLowerCase())).length;

  const filters = [
    { id: "all", label: "All", icon: "package-variant", color: ACCENT },
    { id: "available", label: "Available", icon: "check-circle-outline", color: "#22C55E" },
    { id: "assigned", label: "Assigned", icon: "account-arrow-right", color: "#FBC824" },
    { id: "repair", label: "In Repair", icon: "wrench-outline", color: "#EF4444" },
  ];

  const filteredAssets = assets.filter((a: any) => {
    if (selectedFilter === "all") return true;
    if (selectedFilter === "repair") return ["in repair", "repair"].includes((a.status || "").toLowerCase());
    return (a.status || "").toLowerCase() === selectedFilter;
  });

  const getStatusColors = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "available") return { bg: "rgba(34,197,94,0.2)", text: "#22C55E" };
    if (s === "assigned") return { bg: "rgba(251,200,36,0.2)", text: "#FBC824" };
    if (s.includes("repair")) return { bg: "rgba(239,68,68,0.2)", text: "#EF4444" };
    return { bg: "rgba(145,4,18,0.2)", text: ACCENT };
  };

  const resetForm = () => setForm({
    name: "", asset_tag: "", quantity: "1", category: "laptop",
    brand: "", model: "", serial_number: "", condition: "good",
    purchase_date: "", warranty_expiry: "", purchase_cost: "",
    warehouse_location: "Main Warehouse", warehouse_bin: "", notes: "",
  });

  const handleSave = async () => {
    if (!form.name.trim()) { showAlert("error", "Error", "Asset name is required"); return; }
    if (!form.category) { showAlert("error", "Error", "Category is required"); return; }
    setSaving(true);
    try {
      await api.createAsset(email, {
        name: form.name.trim(),
        asset_tag: form.asset_tag.trim(),
        quantity: parseInt(form.quantity) || 1,
        category: form.category,
        brand: form.brand.trim(),
        model: form.model.trim(),
        serial_number: form.serial_number.trim(),
        condition: form.condition,
        purchase_date: form.purchase_date.trim(),
        warranty_expiry: form.warranty_expiry.trim(),
        purchase_cost: parseFloat(form.purchase_cost) || 0,
        warehouse_location: form.warehouse_location.trim(),
        warehouse_bin: form.warehouse_bin.trim(),
        notes: form.notes.trim(),
        status: "available",
      });
      setShowAddModal(false);
      resetForm();
      dispatch(fetchAssets(email));
      showAlert("success", "Success", "Asset added successfully");
    } catch (e: any) {
      showAlert("error", "Error", e.message || "Failed to add asset");
    } finally {
      setSaving(false);
    }
  };

  const AssetCard = ({ item }: any) => {
    const colors = getStatusColors(item.status);
    return (
      <TouchableOpacity style={styles.assetCard} activeOpacity={0.7}>
        <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
        <View style={styles.assetLeft}>
          <View style={[styles.assetIcon, { backgroundColor: colors.bg }]}>
            <MaterialCommunityIcons name="laptop" size={18} color={colors.text} />
          </View>
          <View style={styles.assetInfo}>
            <Text style={styles.assetName} numberOfLines={1}>{item.name || item.asset_tag || "Asset"}</Text>
            <View style={styles.assetMeta}>
              {item.category ? <Text style={styles.metaText}>{item.category}</Text> : null}
              {item.warehouse_location ? (
                <><View style={styles.metaDot} /><Text style={styles.metaText}>{item.warehouse_location}</Text></>
              ) : null}
            </View>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: colors.text }]} />
          <Text style={[styles.statusText, { color: colors.text }]}>
            {item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : "Unknown"}
          </Text>
        </View>
      </TouchableOpacity>
    );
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
          <Text style={styles.headerTitle}>Assets</Text>
          <Text style={styles.headerSubtitle}>Track company hardware & assignments</Text>
        </View>
        <View style={styles.badge}><Text style={styles.badgeText}>{totalAssets}</Text></View>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading assets...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.statsContainer}>
            {[
              { label: "Total Assets", value: totalAssets, color: ACCENT },
              { label: "Available", value: availableAssets, color: "#22C55E" },
              { label: "Assigned", value: assignedAssets, color: "#FBC824" },
              { label: "In Repair", value: inRepairAssets, color: "#EF4444" },
            ].map((stat, i, arr) => (
              <React.Fragment key={stat.label}>
                <View style={styles.statBox}>
                  <Text style={[styles.statNumber, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
                {i < arr.length - 1 && <View style={styles.statDivider} />}
              </React.Fragment>
            ))}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="warehouse" size={18} color={ACCENT} />
              <Text style={styles.sectionTitle}>Warehouse Inventory</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Check item availability and download warehouse or allocated asset details.</Text>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => showAlert("info", "Check Availability", `${warehouseItems.length} items in warehouse`)}>
                <MaterialCommunityIcons name="magnify" size={16} color={ACCENT} />
                <Text style={styles.actionBtnText}>Check Availability</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => showAlert("info", "Warehouse Excel", "Downloading warehouse data...")}>
                <MaterialCommunityIcons name="download-outline" size={16} color={ACCENT} />
                <Text style={styles.actionBtnText}>Warehouse Excel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => showAlert("info", "Allocated Excel", "Downloading allocated asset data...")}>
                <MaterialCommunityIcons name="download-outline" size={16} color={ACCENT} />
                <Text style={styles.actionBtnText}>Allocated Excel</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
            {filters.map((f) => (
              <TouchableOpacity key={f.id} style={[styles.filterBtn, selectedFilter === f.id && { borderColor: f.color, backgroundColor: `${f.color}25` }]} onPress={() => setSelectedFilter(f.id)}>
                <MaterialCommunityIcons name={f.icon as any} size={15} color={selectedFilter === f.id ? f.color : "#9E9E9E"} />
                <Text style={[styles.filterBtnText, selectedFilter === f.id && { color: f.color, fontWeight: "700" }]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {filteredAssets.length > 0 ? (
            <View style={styles.listContainer}>
              <FlatList data={filteredAssets} keyExtractor={(item) => item.id} scrollEnabled={false} renderItem={({ item }) => <AssetCard item={item} />} ItemSeparatorComponent={() => <View style={{ height: 8 }} />} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="package-variant-closed" size={60} color={ACCENT} />
              <Text style={styles.emptyTitle}>No Assets Found</Text>
              <Text style={styles.emptyText}>{selectedFilter === "all" ? "No assets have been added yet." : `No ${selectedFilter} assets found.`}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
            <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
              <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add Asset</Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      )}

      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Asset</Text>
              <TouchableOpacity onPress={() => { setShowAddModal(false); resetForm(); }}>
                <MaterialCommunityIcons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
              <Field label="Asset Name *" value={form.name} onChangeText={(v: string) => setForm(f => ({ ...f, name: v }))} placeholder="e.g. Dell Laptop XPS 15" />
              <View style={styles.row}>
                <View style={{ flex: 1 }}><Field label="Asset Tag" value={form.asset_tag} onChangeText={(v: string) => setForm(f => ({ ...f, asset_tag: v }))} placeholder="e.g. IT-001" /></View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}><Field label="Quantity" value={form.quantity} onChangeText={(v: string) => setForm(f => ({ ...f, quantity: v }))} keyboardType="numeric" /></View>
              </View>
              <Picker label="Category *" value={form.category} options={CATEGORIES} onSelect={(v: string) => setForm(f => ({ ...f, category: v }))} />
              <Field label="Brand" value={form.brand} onChangeText={(v: string) => setForm(f => ({ ...f, brand: v }))} placeholder="e.g. Dell" />
              <View style={styles.row}>
                <View style={{ flex: 1 }}><Field label="Model" value={form.model} onChangeText={(v: string) => setForm(f => ({ ...f, model: v }))} placeholder="e.g. XPS 15" /></View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}><Field label="Serial Number" value={form.serial_number} onChangeText={(v: string) => setForm(f => ({ ...f, serial_number: v }))} placeholder="S/N" /></View>
              </View>
              <Picker label="Condition" value={form.condition} options={CONDITIONS} onSelect={(v: string) => setForm(f => ({ ...f, condition: v }))} />
              <View style={styles.row}>
                <View style={{ flex: 1 }}><Field label="Purchase Date" value={form.purchase_date} onChangeText={(v: string) => setForm(f => ({ ...f, purchase_date: v }))} placeholder="dd-mm-yyyy" /></View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}><Field label="Warranty Expiry" value={form.warranty_expiry} onChangeText={(v: string) => setForm(f => ({ ...f, warranty_expiry: v }))} placeholder="dd-mm-yyyy" /></View>
              </View>
              <Field label="Purchase Cost" value={form.purchase_cost} onChangeText={(v: string) => setForm(f => ({ ...f, purchase_cost: v }))} keyboardType="numeric" placeholder="0" />
              <View style={styles.row}>
                <View style={{ flex: 1 }}><Field label="Warehouse Location" value={form.warehouse_location} onChangeText={(v: string) => setForm(f => ({ ...f, warehouse_location: v }))} placeholder="Main Warehouse" /></View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}><Field label="Bin" value={form.warehouse_bin} onChangeText={(v: string) => setForm(f => ({ ...f, warehouse_bin: v }))} placeholder="e.g. A-12" /></View>
              </View>
              <Field label="Notes" value={form.notes} onChangeText={(v: string) => setForm(f => ({ ...f, notes: v }))} placeholder="Optional notes..." />
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                <LinearGradient colors={[ACCENT, "#6b0010"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
                  {saving ? <ActivityIndicator color="#FFF" size="small" /> : <><MaterialCommunityIcons name="check" size={18} color="#FFFFFF" /><Text style={styles.addBtnText}>Save Asset</Text></>}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      <ThemedAlert visible={alertState.visible} type={alertState.type} title={alertState.title} message={alertState.message} onClose={() => setAlertState(s => ({ ...s, visible: false }))} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 48, paddingBottom: 16, zIndex: 2 },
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
  statLabel: { fontSize: 9, color: "#9E9E9E", fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5, textAlign: "center" },
  statDivider: { width: 1, height: 32, backgroundColor: "rgba(255,255,255,0.1)" },
  sectionCard: { marginHorizontal: 16, marginBottom: 20, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 14, borderWidth: 1, borderColor: "rgba(145,4,18,0.2)", padding: 16 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
  sectionSubtitle: { fontSize: 12, color: "#9E9E9E", marginBottom: 14, lineHeight: 18 },
  actionRow: { gap: 8 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, backgroundColor: "rgba(145,4,18,0.12)", borderWidth: 1, borderColor: "rgba(145,4,18,0.3)" },
  actionBtnText: { fontSize: 13, color: ACCENT, fontWeight: "600" },
  filterContainer: { paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  filterBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.1)" },
  filterBtnText: { fontSize: 12, fontWeight: "500", color: "#9E9E9E" },
  listContainer: { paddingHorizontal: 16 },
  assetCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: "rgba(145,4,18,0.25)", overflow: "hidden" },
  assetLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  assetIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  assetInfo: { flex: 1 },
  assetName: { fontSize: 14, fontWeight: "700", color: "#FFFFFF", marginBottom: 4 },
  assetMeta: { flexDirection: "row", alignItems: "center" },
  metaText: { fontSize: 10, color: "#9E9E9E", fontWeight: "500" },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: "rgba(255,255,255,0.2)", marginHorizontal: 5 },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: "700" },
  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 13, color: "#9E9E9E", textAlign: "center", lineHeight: 18 },
  addBtn: { marginHorizontal: 16, marginTop: 20, borderRadius: 12, overflow: "hidden" },
  gradientBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  addBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContainer: { backgroundColor: "#0D1117", borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "92%", borderWidth: 1, borderColor: "rgba(145,4,18,0.3)" },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 20, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)" },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  modalScroll: { padding: 20, paddingBottom: 40 },
  row: { flexDirection: "row" },
  fieldWrap: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, color: "#9E9E9E", fontWeight: "600", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  fieldInput: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", color: "#FFFFFF", paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", marginRight: 8 },
  chipActive: { backgroundColor: "rgba(145,4,18,0.3)", borderColor: ACCENT },
  chipText: { fontSize: 12, color: "#9E9E9E", fontWeight: "500" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "700" },
  saveBtn: { marginTop: 8, borderRadius: 12, overflow: "hidden" },
});

export default AssetsScreen;






