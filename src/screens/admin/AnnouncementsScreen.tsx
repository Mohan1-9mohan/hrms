import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList, TextInput, Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchAnnouncements, createAnnouncement, deleteAnnouncement } from "../../store/slices/announcementSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#910412";

const AnnouncementsScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();

  const announcements = useSelector((state: RootState) => state.announcement?.list ?? []);
  const userEmail = useSelector((state: RootState) => state.auth.user?.email || "");
  const loading = useSelector((state: RootState) => state.announcement?.loading ?? false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (userEmail) dispatch(fetchAnnouncements(userEmail));
  }, [dispatch]);

  const handleCreateAnnouncement = async () => {
    if (!title || !description) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setCreating(true);
    try {
      await dispatch(createAnnouncement({
        title,
        description,
        category,
        created_by: userEmail,
      })).unwrap();
      Alert.alert("Success", "Announcement created!");
      setShowCreateModal(false);
      setTitle("");
      setDescription("");
      setCategory("General");
      if (userEmail) dispatch(fetchAnnouncements(userEmail));
    } catch (error) {
      Alert.alert("Error", "Failed to create announcement");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteAnnouncement = async () => {
    if (!selectedAnnouncementId) return;

    setDeleting(true);
    try {
      await dispatch(deleteAnnouncement(selectedAnnouncementId)).unwrap();
      Alert.alert("Success", "Announcement deleted!");
      setShowDeleteConfirm(false);
      setSelectedAnnouncementId(null);
      if (userEmail) dispatch(fetchAnnouncements(userEmail));
    } catch (error) {
      Alert.alert("Error", "Failed to delete announcement");
    } finally {
      setDeleting(false);
    }
  };

  const StatCard = ({ label, value, icon, color }: any) => (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
        <MaterialCommunityIcons name={icon as any} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const AnnouncementCard = ({ item }: any) => (
    <View style={styles.announcementCard}>
      <LinearGradient 
        colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} 
        style={StyleSheet.absoluteFill} 
      />
      <View style={styles.cardHeader}>
        <View style={styles.cardTop}>
          <View style={[styles.categoryBadge, { backgroundColor: `${ACCENT}20` }]}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          <Text style={styles.cardDate}>{item.created_date ? new Date(item.created_date).toLocaleDateString() : "N/A"}</Text>
        </View>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => {
            setSelectedAnnouncementId(item.id);
            setShowDeleteConfirm(true);
          }}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>
      <Text style={styles.announcementTitle}>{item.title}</Text>
      <Text style={styles.announcementDesc}>{item.description}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.createdBy}>By {item.created_by || "Admin"}</Text>
        <View style={[styles.statusBadge, {
          backgroundColor: item.status === "published" ? "rgba(0,200,83,0.15)" : "rgba(255,100,0,0.15)",
          borderColor: item.status === "published" ? "rgba(0,200,83,0.4)" : "rgba(255,100,0,0.4)",
        }]}>
          <Text style={{ fontSize: 10, fontWeight: "700", color: item.status === "published" ? "#00C853" : "#FF6F00" }}>
            {item.status || "draft"}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#1a0000", "#120808", "#0D0D0D"]} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={styles.menuBtn}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Announcements</Text>
          <Text style={styles.headerSubtitle}>Manage company announcements</Text>
        </View>
      </View>

      {loading ? (
        <View style={[styles.centerContainer, { backgroundColor: "transparent" }]}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading announcements...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.statsRow}>
            <StatCard label="Total" value={announcements.length} icon="bullhorn-outline" color={ACCENT} />
            <StatCard label="Published" value={announcements.filter((a: any) => a.status === "published").length} icon="check-circle-outline" color="#00C853" />
          </View>

          <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreateModal(true)}>
            <LinearGradient colors={[ACCENT, "#c92a2a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBtn}>
              <MaterialCommunityIcons name="plus-circle" size={20} color="#FFFFFF" />
              <Text style={styles.createBtnText}>New Announcement</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Announcements ({announcements.length})</Text>
            {announcements.length > 0 ? (
              <FlatList
                data={announcements}
                keyExtractor={(item: any) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => <AnnouncementCard item={item} />}
              />
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="bullhorn-outline" size={48} color={ACCENT} />
                <Text style={styles.emptyText}>No announcements yet</Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Announcement</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                style={styles.input}
                placeholder="Announcement title"
                placeholderTextColor="#666"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, { minHeight: 100 }]}
                placeholder="Announcement description"
                placeholderTextColor="#666"
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryOptions}>
                {["General", "HR", "Finance", "IT", "Operations"].map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.categoryOption, category === cat && styles.categoryOptionActive]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[styles.categoryOptionText, category === cat && styles.categoryOptionTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.submitBtn, creating && styles.submitBtnDisabled]}
              onPress={handleCreateAnnouncement}
              disabled={creating}
            >
              {creating ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialCommunityIcons name="check-circle" size={20} color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>Create</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <MaterialCommunityIcons name="alert-circle-outline" size={48} color={ACCENT} />
            <Text style={styles.confirmTitle}>Delete Announcement?</Text>
            <Text style={styles.confirmText}>This action cannot be undone.</Text>

            <View style={styles.confirmBtnRow}>
              <TouchableOpacity
                style={styles.confirmCancelBtn}
                onPress={() => {
                  setShowDeleteConfirm(false);
                  setSelectedAnnouncementId(null);
                }}
                disabled={deleting}
              >
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmDeleteBtn, deleting && styles.confirmBtnDisabled]}
                onPress={handleDeleteAnnouncement}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmDeleteText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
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
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 11, color: "#9E9E9E", marginTop: 2 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 16, marginTop: 8 },
  statCard: { flex: 1, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 16, borderWidth: 1, borderColor: `rgba(145,4,18,0.2)`, padding: 12, alignItems: "center" },
  statIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  statValue: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 2 },
  statLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600", textAlign: "center" },
  createBtn: { marginBottom: 20, marginTop: 4, borderRadius: 12, overflow: "hidden", elevation: 4 },
  gradientBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  createBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  section: { backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 16, borderWidth: 1, borderColor: `rgba(145,4,18,0.2)`, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 12 },
  announcementCard: { backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 14, borderWidth: 1, borderColor: `rgba(145,4,18,0.2)`, padding: 14, marginBottom: 12, overflow: "hidden" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  categoryBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  categoryText: { fontSize: 11, fontWeight: "700", color: ACCENT },
  cardDate: { fontSize: 11, color: "#9E9E9E" },
  deleteBtn: { padding: 6 },
  announcementTitle: { fontSize: 15, fontWeight: "700", color: "#FFFFFF", marginBottom: 6 },
  announcementDesc: { fontSize: 13, color: "#BDBDBD", lineHeight: 18, marginBottom: 10 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.06)" },
  createdBy: { fontSize: 10, color: "#9E9E9E" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  emptyState: { alignItems: "center", paddingVertical: 40 },
  emptyText: { fontSize: 14, color: "#9E9E9E", marginTop: 12 },

  // Modal styles
  modalOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center", zIndex: 1000 },
  modalContent: { width: "90%", maxHeight: "80%", backgroundColor: "#1a1a1a", borderRadius: 16, borderWidth: 1, borderColor: `rgba(145,4,18,0.3)`, overflow: "hidden" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: `rgba(145,4,18,0.2)` },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  modalBody: { paddingHorizontal: 16, paddingVertical: 16 },
  label: { fontSize: 13, fontWeight: "600", color: "#FFFFFF", marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", paddingHorizontal: 12, paddingVertical: 10, color: "#FFFFFF", fontSize: 14, marginBottom: 12 },
  categoryOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  categoryOption: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: `rgba(145,4,18,0.2)`, backgroundColor: "rgba(255,255,255,0.04)" },
  categoryOptionActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  categoryOptionText: { fontSize: 12, fontWeight: "600", color: "#FFFFFF" },
  categoryOptionTextActive: { color: "#FFFFFF" },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: ACCENT, paddingVertical: 14, marginHorizontal: 16, marginBottom: 16, borderRadius: 10 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },

  // Confirmation Modal
  confirmModal: { width: "80%", backgroundColor: "#1a1a1a", borderRadius: 16, borderWidth: 1, borderColor: `rgba(145,4,18,0.3)`, paddingHorizontal: 20, paddingVertical: 24, alignItems: "center" },
  confirmTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginTop: 16, marginBottom: 8 },
  confirmText: { fontSize: 13, color: "#9E9E9E", marginBottom: 24, textAlign: "center" },
  confirmBtnRow: { flexDirection: "row", gap: 12, width: "100%" },
  confirmCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", alignItems: "center" },
  confirmCancelText: { color: "#9E9E9E", fontSize: 14, fontWeight: "600" },
  confirmDeleteBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: "#EF4444", alignItems: "center" },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmDeleteText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});

export default AnnouncementsScreen;

