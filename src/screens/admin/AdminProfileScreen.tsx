import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../../store";
import { logoutUser } from "../../store/slices/authSlice";
import { useTheme } from "../../context/ThemeContext";
import { ThemeMode } from "../../constants/theme";
import type { ComponentProps } from "react";

type IoniconsName = ComponentProps<typeof Ionicons>["name"];

const ACCENT = "#910412";
const ACCENT_LIGHT = "rgba(145, 4, 18, 0.15)";
const ACCENT_BORDER = "rgba(145, 4, 18, 0.4)";

const THEME_OPTIONS: { key: ThemeMode; label: string; icon: IoniconsName }[] = [
  { key: "light",  label: "Light",  icon: "sunny-outline" },
  { key: "dark",   label: "Dark",   icon: "moon-outline" },
  { key: "system", label: "System", icon: "phone-portrait-outline" },
];

const INFO_ROWS = [
  { icon: "account-outline", label: "Full Name", value: "Administrator" },
  { icon: "identifier", label: "Employee ID", value: "AD-001" },
  { icon: "briefcase-outline", label: "Role", value: "System Administrator" },
  { icon: "office-building-outline", label: "Department", value: "Management" },
  { icon: "email-outline", label: "Email", value: "admin@whizzon.com" },
  { icon: "phone-outline", label: "Phone", value: "+91 98000 00001" },
  { icon: "calendar-outline", label: "Joining Date", value: "01 Jan 2020" },
  { icon: "map-marker-outline", label: "Location", value: "Chennai, India" },
];

const QUICK_STATS = [
  { label: "Employees", value: "24", icon: "account-group-outline" },
  { label: "Projects", value: "8", icon: "briefcase-outline" },
  { label: "Pending Leaves", value: "3", icon: "beach" },
  { label: "Alerts", value: "5", icon: "bell-outline" },
];

const AdminProfileScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { mode, setMode } = useTheme();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#0D0D0D", "#1a0005"]}
        style={StyleSheet.absoluteFillObject}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>My Profile</Text>
        <TouchableOpacity onPress={() => {}}>
          <MaterialCommunityIcons name="pencil-outline" size={22} color={ACCENT} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Avatar Card */}
        <View style={styles.avatarCard}>
          <LinearGradient
            colors={["rgba(145,4,18,0.2)", "rgba(145,4,18,0.05)"]}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.avatarRing}>
            <Text style={styles.avatarText}>AD</Text>
          </View>
          <Text style={styles.name}>Administrator</Text>
          <Text style={styles.role}>System Administrator</Text>
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.statusText}>Active</Text>
          </View>
          <View style={styles.statsRow}>
            {QUICK_STATS.map((s) => (
              <View key={s.label} style={styles.statItem}>
                <MaterialCommunityIcons name={s.icon as any} size={18} color={ACCENT} />
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PERSONAL INFORMATION</Text>
          {INFO_ROWS.map((row) => (
            <View key={row.label} style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <MaterialCommunityIcons name={row.icon as any} size={16} color={ACCENT} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{row.label}</Text>
                <Text style={styles.infoValue}>{row.value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Preferences — Theme + Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PREFERENCES</Text>

          {/* Theme selector */}
          <Text style={styles.prefLabel}>Appearance</Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((opt) => {
              const active = mode === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => setMode(opt.key)}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: active ? ACCENT_LIGHT : "rgba(255,255,255,0.04)",
                      borderColor: active ? ACCENT : "rgba(255,255,255,0.1)",
                    },
                  ]}
                >
                  <Ionicons
                    name={opt.icon}
                    size={20}
                    color={active ? ACCENT : "#9E9E9E"}
                  />
                  <Text style={[styles.themeLabel, { color: active ? "#FFFFFF" : "#9E9E9E" }]}>
                    {opt.label}
                  </Text>
                  {active && <View style={styles.activeIndicator} />}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Notifications toggle */}
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={styles.infoIconBox}>
                <MaterialCommunityIcons name="bell-outline" size={16} color={ACCENT} />
              </View>
              <Text style={styles.settingLabel}>Push Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: "rgba(255,255,255,0.1)", true: ACCENT_BORDER }}
              thumbColor={notificationsEnabled ? ACCENT : "#555"}
            />
          </View>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          {[
            { icon: "lock-outline", label: "Change Password" },
            { icon: "shield-outline", label: "Privacy & Security" },
            { icon: "help-circle-outline", label: "Help & Support" },
          ].map((item) => (
            <TouchableOpacity key={item.label} style={styles.actionRow} onPress={() => {}}>
              <View style={styles.settingLeft}>
                <View style={styles.infoIconBox}>
                  <MaterialCommunityIcons name={item.icon as any} size={16} color={ACCENT} />
                </View>
                <Text style={styles.settingLabel}>{item.label}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#555" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={() => dispatch(logoutUser())}>
          <LinearGradient colors={[ACCENT, "#5a0008"]} style={styles.logoutGradient}>
            <MaterialCommunityIcons name="power" size={18} color="#FFFFFF" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0D0D" },
  orb1: {
    position: "absolute", width: 250, height: 250, borderRadius: 999,
    backgroundColor: "rgba(145, 4, 18, 0.2)", top: -80, right: -60,
  },
  orb2: {
    position: "absolute", width: 200, height: 200, borderRadius: 999,
    backgroundColor: "rgba(145, 4, 18, 0.12)", bottom: 100, left: -60,
  },
  topBar: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12, zIndex: 2,
  },
  topTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  scroll: { paddingHorizontal: 16, paddingTop: 8 },
  avatarCard: {
    alignItems: "center", borderRadius: 24, borderWidth: 1,
    borderColor: ACCENT_BORDER, padding: 24, marginBottom: 16, overflow: "hidden",
  },
  avatarRing: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: ACCENT_LIGHT, borderWidth: 2.5,
    borderColor: ACCENT, alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
  name: { fontSize: 22, fontWeight: "800", color: "#FFFFFF", marginBottom: 4 },
  role: { fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 10 },
  onlineBadge: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(0,200,83,0.1)", borderWidth: 1,
    borderColor: "rgba(0,200,83,0.3)", paddingHorizontal: 12,
    paddingVertical: 4, borderRadius: 20, marginBottom: 20,
  },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#00C853", marginRight: 6 },
  statusText: { color: "#00C853", fontSize: 12, fontWeight: "700" },
  statsRow: { flexDirection: "row", width: "100%", justifyContent: "space-around" },
  statItem: { alignItems: "center", gap: 4 },
  statValue: { fontSize: 18, fontWeight: "800", color: "#FFFFFF" },
  statLabel: { fontSize: 10, color: "rgba(255,255,255,0.45)", fontWeight: "600", textTransform: "uppercase" },
  section: {
    backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 18,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
    padding: 16, marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 10, fontWeight: "700", color: "rgba(255,255,255,0.35)",
    letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14,
  },
  prefLabel: {
    fontSize: 13, color: "rgba(255,255,255,0.6)", fontWeight: "600", marginBottom: 10,
  },
  // Theme selector
  themeRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  themeOption: {
    flex: 1, alignItems: "center", paddingVertical: 12,
    borderRadius: 12, borderWidth: 1.5, gap: 5, position: "relative",
  },
  themeLabel: { fontSize: 11, fontWeight: "700" },
  activeIndicator: {
    position: "absolute", bottom: 5, width: 18, height: 3,
    borderRadius: 2, backgroundColor: ACCENT,
  },
  infoRow: {
    flexDirection: "row", alignItems: "center", paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)",
  },
  infoIconBox: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: ACCENT_LIGHT, alignItems: "center",
    justifyContent: "center", marginRight: 12,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: "600", letterSpacing: 0.8 },
  infoValue: { fontSize: 14, color: "#FFFFFF", fontWeight: "500", marginTop: 2 },
  settingRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingVertical: 10, borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  settingLeft: { flexDirection: "row", alignItems: "center" },
  settingLabel: { fontSize: 14, color: "#FFFFFF", fontWeight: "500", marginLeft: 12 },
  actionRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingVertical: 12, borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  logoutBtn: {
    borderRadius: 16, overflow: "hidden", marginTop: 8,
    borderWidth: 1, borderColor: ACCENT_BORDER,
  },
  logoutGradient: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, padding: 16,
  },
  logoutText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
});

export default AdminProfileScreen;