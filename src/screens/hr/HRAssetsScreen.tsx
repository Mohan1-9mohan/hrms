import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchAssets } from "../../store/slices/assetSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useTheme } from "../../context/ThemeContext";

const ACCENT = "#0343a8";

const HRAssetsScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const assets = useSelector((state: RootState) => (state as any).assets?.assets ?? []);
    const warehouseItems = useSelector((state: RootState) => (state as any).assets?.warehouseItems ?? []);
    const departmentAssessments = useSelector((state: RootState) => (state as any).assets?.departmentAssessments ?? []);
    const loading = useSelector((state: RootState) => (state as any).assets?.loading ?? false);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const { resolvedMode } = useTheme();
  const isLight = resolvedMode === "light";

  const C = {
    bg: isLight ? "#F5F5F7" : "#0D0D0D",
    gradient: isLight
      ? (["#EAF1FB", "#F0F4FF", "#F5F5F7"] as const)
      : (["#000a1a", "#000814", "#0D0D0D"] as const),
    menuIconColor: isLight ? "#1A1A1A" : "#FFFFFF",
    menuBtnBg: isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.08)",
    textPrimary: isLight ? "#1A1A1A" : "#FFFFFF",
    textSecondary: isLight ? "#5A5A5A" : "#9E9E9E",
    badgeText: "#FFFFFF",
    loadingText: isLight ? "#1A1A1A" : "#FFFFFF",
    statsContainerBg: isLight ? "#FFFFFF" : "rgba(255,255,255,0.04)",
    statsContainerBorder: isLight ? "rgba(3,67,168,0.18)" : "rgba(3,67,168,0.2)",
    statDivider: isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)",
    sectionCardBg: isLight ? "#FFFFFF" : "rgba(255,255,255,0.04)",
    sectionCardBorder: isLight ? "rgba(3,67,168,0.18)" : "rgba(3,67,168,0.2)",
    actionBtnBg: isLight ? "rgba(3,67,168,0.08)" : "rgba(3,67,168,0.12)",
    actionBtnBorder: isLight ? "rgba(3,67,168,0.2)" : "rgba(3,67,168,0.3)",
    filterBtnBg: isLight ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.05)",
    filterBtnBorder: isLight ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.1)",
    assetCardBorder: isLight ? "rgba(3,67,168,0.18)" : "rgba(3,67,168,0.25)",
    cardGradient: isLight
      ? (["rgba(3,67,168,0.06)", "rgba(3,67,168,0.02)"] as const)
      : (["rgba(3,67,168,0.08)", "rgba(3,67,168,0.02)"] as const),
    metaDot: isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)",
    addBtnText: "#FFFFFF",
  };

  useEffect(() => {
    if (email) dispatch(fetchAssets(email));
  }, [email]);

  const totalAssets = assets.length;
  const availableAssets = assets.filter((a: any) =>
    (a.status || "").toLowerCase() === "available"
  ).length;
  const assignedAssets = assets.filter((a: any) =>
    (a.status || "").toLowerCase() === "assigned"
  ).length;
  const inRepairAssets = assets.filter((a: any) =>
    (a.status || "").toLowerCase() === "in repair" ||
    (a.status || "").toLowerCase() === "repair"
  ).length;

  const filters = [
    { id: "all", label: "All", icon: "package-variant", color: ACCENT },
    { id: "available", label: "Available", icon: "check-circle-outline", color: "#22C55E" },
    { id: "assigned", label: "Assigned", icon: "account-arrow-right", color: "#FBC824" },
    { id: "repair", label: "In Repair", icon: "wrench-outline", color: "#EF4444" },
  ];

  const filteredAssets = assets.filter((a: any) => {
    if (selectedFilter === "all") return true;
    if (selectedFilter === "repair")
      return ["in repair", "repair"].includes((a.status || "").toLowerCase());
    return (a.status || "").toLowerCase() === selectedFilter;
  });

  const getStatusColors = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "available") return { bg: "rgba(34,197,94,0.2)", text: "#22C55E" };
    if (s === "assigned") return { bg: "rgba(251,200,36,0.2)", text: "#FBC824" };
    if (s.includes("repair")) return { bg: "rgba(239,68,68,0.2)", text: "#EF4444" };
    return { bg: "rgba(3,67,168,0.2)", text: ACCENT };
  };

  const AssetCard = ({ item }: any) => {
    const colors = getStatusColors(item.status);
    return (
      <TouchableOpacity style={[styles.assetCard, { borderColor: C.assetCardBorder }]} activeOpacity={0.7}>
        <LinearGradient
          colors={C.cardGradient as any}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.assetLeft}>
          <View style={[styles.assetIcon, { backgroundColor: colors.bg }]}>
            <MaterialCommunityIcons name="laptop" size={18} color={colors.text} />
          </View>
          <View style={styles.assetInfo}>
            <Text style={[styles.assetName, { color: C.textPrimary }]} numberOfLines={1}>
              {item.name || item.asset_tag || "Asset"}
            </Text>
            <View style={styles.assetMeta}>
              {item.category ? (
                <Text style={[styles.metaText, { color: C.textSecondary }]}>{item.category}</Text>
              ) : null}
              {item.department ? (
                <>
                  <View style={[styles.metaDot, { backgroundColor: C.metaDot }]} />
                  <Text style={[styles.metaText, { color: C.textSecondary }]}>{item.department}</Text>
                </>
              ) : null}
            </View>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: colors.text }]} />
          <Text style={[styles.statusText, { color: colors.text }]}>
            {item.status
              ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
              : "Unknown"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: C.bg }]}>
      <LinearGradient
        colors={C.gradient as any}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrbs color={ACCENT} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={[styles.menuBtn, { backgroundColor: C.menuBtnBg }]}
        >
          <MaterialCommunityIcons name="menu" size={26} color={C.menuIconColor} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.headerTitle, { color: C.textPrimary }]}>Assets</Text>
          <Text style={[styles.headerSubtitle, { color: C.textSecondary }]}>Track company hardware & assignments</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: ACCENT }]}>
          <Text style={[styles.badgeText, { color: C.badgeText }]}>{totalAssets}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: C.loadingText, marginTop: 12 }}>Loading assets...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          {/* Stats */}
          <View style={[styles.statsContainer, { backgroundColor: C.statsContainerBg, borderColor: C.statsContainerBorder }]}>
            {[
              { label: "Total Assets", value: totalAssets, color: ACCENT },
              { label: "Available", value: availableAssets, color: "#22C55E" },
              { label: "Assigned", value: assignedAssets, color: "#FBC824" },
              { label: "In Repair", value: inRepairAssets, color: "#EF4444" },
            ].map((stat, i, arr) => (
              <React.Fragment key={stat.label}>
                <View style={styles.statBox}>
                  <Text style={[styles.statNumber, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={[styles.statLabel, { color: C.textSecondary }]}>{stat.label}</Text>
                </View>
                {i < arr.length - 1 && <View style={[styles.statDivider, { backgroundColor: C.statDivider }]} />}
              </React.Fragment>
            ))}
          </View>

          {/* Warehouse Inventory */}
          <View style={[styles.sectionCard, { backgroundColor: C.sectionCardBg, borderColor: C.sectionCardBorder }]}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="warehouse" size={18} color={ACCENT} />
              <Text style={[styles.sectionTitle, { color: C.textPrimary }]}>Warehouse Inventory</Text>
            </View>
            <Text style={[styles.sectionSubtitle, { color: C.textSecondary }]}>
              Check item availability and download warehouse or allocated asset details.
            </Text>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: C.actionBtnBg, borderColor: C.actionBtnBorder }]}
                onPress={() => Alert.alert("Check Availability", `${warehouseItems.length} items in warehouse`)}
              >
                <MaterialCommunityIcons name="magnify" size={16} color={ACCENT} />
                <Text style={[styles.actionBtnText, { color: ACCENT }]}>Check Availability</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: C.actionBtnBg, borderColor: C.actionBtnBorder }]}
                onPress={() => Alert.alert("Warehouse Excel", "Downloading warehouse data...")}
              >
                <MaterialCommunityIcons name="download-outline" size={16} color={ACCENT} />
                <Text style={[styles.actionBtnText, { color: ACCENT }]}>Warehouse Excel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: C.actionBtnBg, borderColor: C.actionBtnBorder }]}
                onPress={() => Alert.alert("Allocated Excel", "Downloading allocated asset data...")}
              >
                <MaterialCommunityIcons name="download-outline" size={16} color={ACCENT} />
                <Text style={[styles.actionBtnText, { color: ACCENT }]}>Allocated Excel</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            {filters.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={[
                  styles.filterBtn,
                  { backgroundColor: C.filterBtnBg, borderColor: C.filterBtnBorder },
                  selectedFilter === f.id && {
                    borderColor: f.color,
                    backgroundColor: `${f.color}25`,
                  },
                ]}
                onPress={() => setSelectedFilter(f.id)}
              >
                <MaterialCommunityIcons
                  name={f.icon as any}
                  size={15}
                  color={selectedFilter === f.id ? f.color : C.textSecondary}
                />
                <Text style={[
                  styles.filterBtnText,
                  { color: C.textSecondary },
                  selectedFilter === f.id && { color: f.color, fontWeight: "700" },
                ]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Asset List */}
          {filteredAssets.length > 0 ? (
            <View style={styles.listContainer}>
              <FlatList
                data={filteredAssets}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => <AssetCard item={item} />}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
              />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="package-variant-closed" size={60} color={ACCENT} />
              <Text style={[styles.emptyTitle, { color: C.textPrimary }]}>No Assets Found</Text>
              <Text style={[styles.emptyText, { color: C.textSecondary }]}>
                {selectedFilter === "all"
                  ? "No assets have been added yet."
                  : `No ${selectedFilter} assets found.`}
              </Text>
            </View>
          )}

          {/* Add Asset Button */}
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => Alert.alert("Add Asset", "Asset creation coming soon.")}
          >
            <LinearGradient
              colors={[ACCENT, "#0550c8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBtn}
            >
              <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
              <Text style={[styles.addBtnText, { color: C.addBtnText }]}>Add Asset</Text>
            </LinearGradient>
          </TouchableOpacity>

        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    zIndex: 2,
  },
  menuBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 24, fontWeight: "800" },
  headerSubtitle: { fontSize: 11, marginTop: 2 },
  badge: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: "center", justifyContent: "center", marginLeft: 12,
  },
  badgeText: { fontSize: 14, fontWeight: "800" },
  scroll: { paddingBottom: 40 },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },

  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 20,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 16,
  },
  statBox: { flex: 1, alignItems: "center" },
  statNumber: { fontSize: 20, fontWeight: "900", marginBottom: 4 },
  statLabel: {
    fontSize: 9, fontWeight: "700",
    textTransform: "uppercase", letterSpacing: 0.5, textAlign: "center",
  },
  statDivider: { width: 1, height: 32 },

  sectionCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  sectionTitle: { fontSize: 14, fontWeight: "700" },
  sectionSubtitle: { fontSize: 12, marginBottom: 14, lineHeight: 18 },
  actionRow: { gap: 8 },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionBtnText: { fontSize: 13, fontWeight: "600" },

  filterContainer: { paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  filterBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  filterBtnText: { fontSize: 12, fontWeight: "500" },

  listContainer: { paddingHorizontal: 16 },
  assetCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  assetLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  assetIcon: {
    width: 40, height: 40, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  assetInfo: { flex: 1 },
  assetName: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  assetMeta: { flexDirection: "row", alignItems: "center" },
  metaText: { fontSize: 10, fontWeight: "500" },
  metaDot: {
    width: 3, height: 3, borderRadius: 1.5, marginHorizontal: 5,
  },
  statusBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: "700" },

  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 13, textAlign: "center", lineHeight: 18 },

  addBtn: { marginHorizontal: 16, marginTop: 20, borderRadius: 12, overflow: "hidden" },
  gradientBtn: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 8, paddingVertical: 14,
  },
  addBtnText: { fontSize: 16, fontWeight: "700" },
});

export default HRAssetsScreen;
