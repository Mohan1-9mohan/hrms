import React from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import AnimatedOrbs from "../../components/AnimatedOrbs";

const ACCENT = "#0343a8";

const HRProfileScreen = () => {
  const navigation = useNavigation<any>();
  const { currentProfile, loading } = useSelector((state: RootState) => state.profile);
  const { user } = useSelector((state: RootState) => state.auth);

  // Fallback to hardcoded data if profile not loaded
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
    { icon: "email-outline", label: "Work Email", value: profile.email || "Not set" },
    { icon: "badge-account-outline", label: "Employee ID", value: profile.id || "Not set" },
    { icon: "calendar-outline", label: "Joined", value: profile.joinDate || "Not set" },
    { icon: "domain", label: "Department", value: profile.department || "Not set" },
    { icon: "briefcase-outline", label: "Designation", value: profile.role || "Not set" },
    { icon: "phone-outline", label: "Phone", value: profile.phone || "Not set" },
  ];

  const documents = [
    { icon: "card-account-details-outline", label: "National ID / Aadhaar", status: "Upload" },
    { icon: "home-outline", label: "Address Proof", status: "Upload" },
    { icon: "school-outline", label: "Academic Certificate", status: "Upload" },
    { icon: "file-document-outline", label: "Tax Document", status: "Upload" },
  ];

  if (loading) {
    return (
      <View style={[styles.root, { justifyContent: "center", alignItems: "center" }]}>
        <LinearGradient
          colors={["#000a1a", "#000814", "#0D0D0D"]}
          style={StyleSheet.absoluteFill}
        />
        <ActivityIndicator size="large" color={ACCENT} />
        <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#000a1a", "#000814", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrbs color={ACCENT} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate("Dashboard")} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>My Profile</Text>
        <TouchableOpacity style={styles.editBtn}>
          <MaterialCommunityIcons name="pencil-outline" size={20} color={ACCENT} />
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <LinearGradient
            colors={["rgba(3,67,168,0.3)", "rgba(3,67,168,0.1)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileEmail}>{profile.email}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{profile.role || "hr"}</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{profile.status || "Active"}</Text>
            </View>
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Text style={styles.sectionSubtitle}>View your profile details. Edit to update your information.</Text>
          {details.map((item, index) => (
            <View key={index} style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <MaterialCommunityIcons name={item.icon as any} size={20} color={ACCENT} />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>{item.label}</Text>
                <Text style={styles.detailValue}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Document Uploads */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Document Uploads</Text>
          <Text style={styles.sectionSubtitle}>Upload identity, address, academic, tax, and employment documents.</Text>
          {documents.map((doc, index) => (
            <View key={index} style={styles.docRow}>
              <View style={styles.detailIcon}>
                <MaterialCommunityIcons name={doc.icon as any} size={20} color={ACCENT} />
              </View>
              <Text style={styles.docLabel}>{doc.label}</Text>
              <TouchableOpacity style={styles.uploadBtn}>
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
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    zIndex: 2,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center", justifyContent: "center",
  },
  topTitle: {
    flex: 1, textAlign: "center",
    fontSize: 18, fontWeight: "800", color: "#FFFFFF",
  },
  editBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(3,67,168,0.15)",
    borderWidth: 1, borderColor: "rgba(3,67,168,0.4)",
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
  },
  editText: { color: ACCENT, fontWeight: "700", fontSize: 13 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  profileCard: {
    borderRadius: 20, borderWidth: 1,
    borderColor: "rgba(3,67,168,0.3)",
    padding: 24, alignItems: "center",
    marginBottom: 20, overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: "rgba(3,67,168,0.4)",
    borderWidth: 2, borderColor: ACCENT,
    alignItems: "center", justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
  profileName: { fontSize: 20, fontWeight: "800", color: "#FFFFFF", marginBottom: 4 },
  profileEmail: { fontSize: 13, color: "#9E9E9E", marginBottom: 12 },
  badgeRow: { flexDirection: "row", gap: 8 },
  roleBadge: {
    backgroundColor: "rgba(3,67,168,0.25)",
    borderRadius: 8, borderWidth: 1,
    borderColor: "rgba(3,67,168,0.4)",
    paddingHorizontal: 12, paddingVertical: 4,
  },
  roleBadgeText: { color: ACCENT, fontWeight: "700", fontSize: 12 },
  statusBadge: {
    backgroundColor: "rgba(0,200,83,0.15)",
    borderRadius: 8, borderWidth: 1,
    borderColor: "rgba(0,200,83,0.4)",
    paddingHorizontal: 12, paddingVertical: 4,
  },
  statusBadgeText: { color: "#00C853", fontWeight: "700", fontSize: 12 },
  section: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16, borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
    padding: 16, marginBottom: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 4 },
  sectionSubtitle: { fontSize: 12, color: "#9E9E9E", marginBottom: 16 },
  detailRow: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  detailIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(3,67,168,0.15)",
    alignItems: "center", justifyContent: "center",
    marginRight: 12,
  },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: 12, color: "#9E9E9E", marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  docRow: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  docLabel: { flex: 1, fontSize: 14, color: "#FFFFFF", fontWeight: "500", marginLeft: 12 },
  uploadBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(3,67,168,0.15)",
    borderWidth: 1, borderColor: "rgba(3,67,168,0.3)",
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
  },
  uploadText: { color: ACCENT, fontWeight: "700", fontSize: 12 },
});

export default HRProfileScreen;
