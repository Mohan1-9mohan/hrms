import React, { useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, ActivityIndicator,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { fetchAnnouncements } from "../../store/slices/announcementSlice";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";

const ACCENT = "#0343a8";

const priorityColors: Record<string, { bg: string; text: string }> = {
  high: { bg: "rgba(239,68,68,0.15)", text: "#EF4444" },
  normal: { bg: "rgba(3,67,168,0.15)", text: "#60a5fa" },
  low: { bg: "rgba(34,197,94,0.15)", text: "#22C55E" },
};

const HRAnnouncementsScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const email = useSelector((state: RootState) => state.auth.user?.email ?? "");
  const announcements = useSelector((state: RootState) => state.announcement?.list ?? []);
  const loading = useSelector((state: RootState) => state.announcement?.loading ?? false);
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
    cardBorder: isLight ? "rgba(3,67,168,0.18)" : "rgba(3,67,168,0.25)",
    cardGradient: isLight
      ? (["rgba(3,67,168,0.06)", "rgba(3,67,168,0.02)"] as const)
      : (["rgba(3,67,168,0.08)", "rgba(3,67,168,0.02)"] as const),
  };

  useEffect(() => {
    if (email) dispatch(fetchAnnouncements(email));
  }, [email]);

  return (
    <View style={[styles.root, { backgroundColor: C.bg }]}>
      <LinearGradient colors={C.gradient as any} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={[styles.menuBtn, { backgroundColor: C.menuBtnBg }]}>
          <MaterialCommunityIcons name="menu" size={26} color={C.menuIconColor} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.headerTitle, { color: C.textPrimary }]}>Announcements</Text>
          <Text style={[styles.headerSubtitle, { color: C.textSecondary }]}>Company-wide announcements</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: ACCENT }]}><Text style={[styles.badgeText, { color: C.badgeText }]}>{announcements.length}</Text></View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={ACCENT} />
        </View>
      ) : (
        <FlatList
          data={[...announcements].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())}
          keyExtractor={(item: any, i: number) => item.id || i.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }: any) => {
            const p = item.category || item.priority || "normal";
            const colors = priorityColors[p.toLowerCase()] || priorityColors.normal;
            return (
              <View style={[styles.card, { borderColor: C.cardBorder }]}>
                <LinearGradient colors={C.cardGradient as any} style={StyleSheet.absoluteFill} />
                <View style={styles.cardTop}>
                  <View style={[styles.priorityBadge, { backgroundColor: colors.bg }]}>
                    <Text style={[styles.priorityText, { color: colors.text }]}>{p}</Text>
                  </View>
                  <Text style={[styles.cardDate, { color: C.textSecondary }]}>{item.date}</Text>
                </View>
                <Text style={[styles.cardTitle, { color: C.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.cardDesc, { color: C.textSecondary }]}>{item.description}</Text>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="bullhorn-outline" size={60} color={ACCENT} />
              <Text style={[styles.emptyTitle, { color: C.textPrimary }]}>No Announcements</Text>
              <Text style={[styles.emptyText, { color: C.textSecondary }]}>Check back later for updates</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 16, zIndex: 2 },
  menuBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 24, fontWeight: "800" },
  headerSubtitle: { fontSize: 11, marginTop: 2 },
  badge: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", marginLeft: 12 },
  badgeText: { fontSize: 14, fontWeight: "800" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 12, overflow: "hidden" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  priorityBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  priorityText: { fontSize: 10, fontWeight: "700", textTransform: "capitalize" },
  cardDate: { fontSize: 11 },
  cardTitle: { fontSize: 15, fontWeight: "700", marginBottom: 6 },
  cardDesc: { fontSize: 13, lineHeight: 18 },
  empty: { alignItems: "center", paddingVertical: 80 },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 13 },
});

export default HRAnnouncementsScreen;
