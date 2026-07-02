import React from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useTheme } from "../../context/ThemeContext";
import { ThemeMode } from "../../constants/theme";
import type { ComponentProps } from "react";

type IoniconsName = ComponentProps<typeof Ionicons>["name"];

const THEME_OPTIONS: { key: ThemeMode; label: string; icon: IoniconsName }[] = [
  { key: "light",  label: "Light",  icon: "sunny-outline" },
  { key: "dark",   label: "Dark",   icon: "moon-outline" },
  { key: "system", label: "System", icon: "phone-portrait-outline" },
];

const ACCENT = "#0343a8";

const HRProfileScreen = () => {
  const navigation = useNavigation<any>();
  const { currentProfile, loading } = useSelector((state: RootState) => state.profile);
  const { user } = useSelector((state: RootState) => state.auth);
  const { mode, setMode, resolvedMode } = useTheme();

  const isLight = resolvedMode === "light";

  // Dynamic colors based on resolved theme
  const bg         = isLight ? "#F5F5F7" : "#0D0D0D";
  const gradColors = isLight
    ? ["#EAF1FB", "#F0F4FF", "#F5F5F7"] as const
    : ["#000a1a", "#000814", "#0D0D0D"] as const;
  const cardBg     = isLight ? "rgb(170, 200, 243)" : "rgba(255,255,255,0.03)";
  const cardBorder = isLight ? "rgba(3,67,168,0.2)"    : "rgba(3,67,168,0.3)";
  const sectionBg  = isLight ? "rgb(170, 200, 243)" : "rgba(255,255,255,0.04)";
  const textPrimary   = isLight ? "#1A1A1A" : "#FFFFFF";
  const textSecondary = isLight ? "#5A5A5A" : "#9E9E9E";
  const divider       = isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
  const backBtnBg     = isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)";
  const iconBg        = isLight ? "rgba(3,67,168,0.1)" : "rgba(3,67,168,0.15)";

  const profile = currentProfile || {
    name: user?.name || "HR User",
    email: user?.email || "hr@hansvl.com",
    role: "HR Manager",
    department: "HR",
    status: "Active",
    phone: "Not set",
    joinDate: "Apr 20, 2026",
    id: "EMP-004",
  };

  const initials = profile.name
    ? profile.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "HU";

  const details = [
    { icon: "email-outline",           label: "Work Email",   value: profile.email      || "Not set" },
    { icon: "badge-account-outline",   label: "Employee ID",  value: profile.id         || "Not set" },
    { icon: "calendar-outline",        label: "Joined",       value: profile.joinDate   || "Not set" },
    { icon: "domain",                  label: "Department",   value: profile.department || "Not set" },
    { icon: "briefcase-outline",       label: "Designation",  value: profile.role       || "Not set" },
    { icon: "phone-outline",           label: "Phone",        value: profile.phone      || "Not set" },
  ];

  const documents = [
    { icon: "card-account-details-outline", label: "National ID / Aadhaar" },
    { icon: "home-outline",                 label: "Address Proof" },
    { icon: "school-outline",               label: "Academic Certificate" },
    { icon: "file-document-outline",        label: "Tax Document" },
  ];

  if (loading) {
    return (
      <View style={[styles.root, { backgroundColor: bg, justifyContent: "center", alignItems: "center" }]}>
        <LinearGradient colors={gradColors} style={StyleSheet.absoluteFill} />
        <ActivityIndicator size="large" color={ACCENT} />
        <Text style={{ color: textPrimary, marginTop: 12 }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <LinearGradient colors={gradColors} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.navigate("HomeTabs")}
          style={[styles.backBtn, { backgroundColor: backBtnBg }]}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.topTitle, { color: textPrimary }]}>My Profile</Text>
        <TouchableOpacity style={[styles.editBtn, { backgroundColor: iconBg, borderColor: "rgba(3,67,168,0.4)" }]}>
          <MaterialCommunityIcons name="pencil-outline" size={20} color={ACCENT} />
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <LinearGradient
            colors={["rgba(3,67,168,0.3)", "rgba(3,67,168,0.1)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.profileName, { color: textPrimary }]}>{profile.name}</Text>
          <Text style={[styles.profileEmail, { color: textSecondary }]}>{profile.email}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{profile.role || "hr"}</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{profile.status || "Active"}</Text>
            </View>
          </View>
        </View>

        {/* Appearance */}
        <View style={[styles.section, { backgroundColor: sectionBg, borderColor: cardBorder }]}>
          <Text style={[styles.sectionTitle, { color: textPrimary }]}>Appearance</Text>
          <Text style={[styles.sectionSubtitle, { color: textSecondary }]}>
            Choose how the app looks on your device.
          </Text>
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
                      backgroundColor: active
                        ? isLight ? "rgba(3,67,168,0.12)" : "rgba(3,67,168,0.2)"
                        : isLight ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.04)",
                      borderColor: active ? ACCENT : isLight ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.1)",
                    },
                  ]}
                >
                  <Ionicons name={opt.icon} size={22} color={active ? ACCENT : textSecondary} />
                  <Text style={[styles.themeLabel, { color: active ? textPrimary : textSecondary }]}>
                    {opt.label}
                  </Text>
                  {active && <View style={styles.activeIndicator} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Personal Info */}
        <View style={[styles.section, { backgroundColor: sectionBg, borderColor: cardBorder }]}>
          <Text style={[styles.sectionTitle, { color: textPrimary }]}>Personal Information</Text>
          <Text style={[styles.sectionSubtitle, { color: textSecondary }]}>
            View your profile details. Edit to update your information.
          </Text>
          {details.map((item, index) => (
            <View key={index} style={[styles.detailRow, { borderBottomColor: divider }]}>
              <View style={[styles.detailIcon, { backgroundColor: iconBg }]}>
                <MaterialCommunityIcons name={item.icon as any} size={20} color={ACCENT} />
              </View>
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: textSecondary }]}>{item.label}</Text>
                <Text style={[styles.detailValue, { color: textPrimary }]}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Document Uploads */}
        <View style={[styles.section, { backgroundColor: sectionBg, borderColor: cardBorder }]}>
          <Text style={[styles.sectionTitle, { color: textPrimary }]}>Document Uploads</Text>
          <Text style={[styles.sectionSubtitle, { color: textSecondary }]}>
            Upload identity, address, academic, tax, and employment documents.
          </Text>
          {documents.map((doc, index) => (
            <View key={index} style={[styles.docRow, { borderBottomColor: divider }]}>
              <View style={[styles.detailIcon, { backgroundColor: iconBg }]}>
                <MaterialCommunityIcons name={doc.icon as any} size={20} color={ACCENT} />
              </View>
              <Text style={[styles.docLabel, { color: textPrimary }]}>{doc.label}</Text>
              <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: iconBg, borderColor: "rgba(3,67,168,0.3)" }]}>
                <MaterialCommunityIcons name="upload-outline" size={16} color={ACCENT} />
                <Text style={styles.uploadText}>Upload</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 48, paddingBottom: 16, zIndex: 2,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: "center", justifyContent: "center",
  },
  topTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "800" },
  editBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
  },
  editText: { color: ACCENT, fontWeight: "700", fontSize: 13 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  profileCard: {
    borderRadius: 20, borderWidth: 1, padding: 24,
    alignItems: "center", marginBottom: 20, overflow: "hidden",
  },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: "rgba(3,67,168,0.4)",
    borderWidth: 2, borderColor: ACCENT,
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
  profileName: { fontSize: 20, fontWeight: "800", marginBottom: 4 },
  profileEmail: { fontSize: 13, marginBottom: 12 },
  badgeRow: { flexDirection: "row", gap: 8 },
  roleBadge: {
    backgroundColor: "rgba(3,67,168,0.25)", borderRadius: 8,
    borderWidth: 1, borderColor: "rgba(3,67,168,0.4)",
    paddingHorizontal: 12, paddingVertical: 4,
  },
  roleBadgeText: { color: ACCENT, fontWeight: "700", fontSize: 12 },
  statusBadge: {
    backgroundColor: "rgba(0,200,83,0.15)", borderRadius: 8,
    borderWidth: 1, borderColor: "rgba(0,200,83,0.4)",
    paddingHorizontal: 12, paddingVertical: 4,
  },
  statusBadgeText: { color: "#00C853", fontWeight: "700", fontSize: 12 },
  section: {
    borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", marginBottom: 4 },
  sectionSubtitle: { fontSize: 12, marginBottom: 16 },
  themeRow: { flexDirection: "row", gap: 10 },
  themeOption: {
    flex: 1, alignItems: "center", paddingVertical: 14,
    borderRadius: 12, borderWidth: 1.5, gap: 6, position: "relative",
  },
  themeLabel: { fontSize: 12, fontWeight: "700" },
  activeIndicator: {
    position: "absolute", bottom: 6, width: 20, height: 3,
    borderRadius: 2, backgroundColor: ACCENT,
  },
  detailRow: {
    flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1,
  },
  detailIcon: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: "center", justifyContent: "center", marginRight: 12,
  },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: 12, marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: "600" },
  docRow: {
    flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1,
  },
  docLabel: { flex: 1, fontSize: 14, fontWeight: "500", marginLeft: 12 },
  uploadBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
  },
  uploadText: { color: ACCENT, fontWeight: "700", fontSize: 12 },
});

export default HRProfileScreen;