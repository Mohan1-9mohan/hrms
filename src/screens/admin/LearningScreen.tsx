import React, { useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { mockCourses } from "../../data/mockData";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#910412";

const CATEGORY_COLORS: Record<string, string> = {
  Compliance:   "#60a5fa",
  Engineering:  "#a78bfa",
  Management:   "#FBC824",
  "Soft Skills": "#00C853",
};

const LearningScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState("All");

  const categories = ["All", ...Array.from(new Set(mockCourses.map((c) => c.category)))];
  const filtered = filter === "All" ? mockCourses : mockCourses.filter((c) => c.category === filter);

  const completed = mockCourses.filter((c) => c.progress === 100).length;
  const inProgress = mockCourses.filter((c) => c.progress > 0 && c.progress < 100).length;
  const avgProgress = mockCourses.length > 0
    ? Math.round(mockCourses.reduce((s, c) => s + c.progress, 0) / mockCourses.length)
    : 0;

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
          <Text style={styles.headerTitle}>Learning</Text>
          <Text style={styles.headerSubtitle}>Employee training & courses</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: ACCENT }]}>
          <Text style={styles.countText}>{mockCourses.length}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: ACCENT }]}>{mockCourses.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#00C853" }]}>{completed}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#FBC824" }]}>{inProgress}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#60a5fa" }]}>{avgProgress}%</Text>
          <Text style={styles.statLabel}>Avg</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {categories.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.filterPill, filter === c && { backgroundColor: ACCENT, borderColor: ACCENT }]}
            onPress={() => setFilter(c)}
          >
            <Text style={[styles.filterText, filter === c && { color: "#FFFFFF" }]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const prog = item.progress;
          const catColor = CATEGORY_COLORS[item.category] || ACCENT;
          const isDone = prog === 100;
          return (
            <View style={styles.card}>
              <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
              <View style={styles.cardHeader}>
                <View style={[styles.courseIcon, { backgroundColor: `${catColor}20` }]}>
                  <MaterialCommunityIcons name="school-outline" size={20} color={catColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.title}</Text>
                  <View style={styles.metaRow}>
                    <View style={[styles.catBadge, { backgroundColor: `${catColor}20` }]}>
                      <Text style={[styles.catText, { color: catColor }]}>{item.category}</Text>
                    </View>
                    <MaterialCommunityIcons name="clock-outline" size={11} color="#9E9E9E" />
                    <Text style={styles.duration}>{item.duration}</Text>
                  </View>
                </View>
                {isDone && (
                  <View style={styles.doneBadge}>
                    <MaterialCommunityIcons name="check-circle" size={20} color="#00C853" />
                  </View>
                )}
              </View>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Progress</Text>
                <Text style={[styles.progressPct, { color: isDone ? "#00C853" : prog >= 50 ? "#FBC824" : ACCENT }]}>{prog}%</Text>
              </View>
              <View style={styles.progressBg}>
                <LinearGradient
                  colors={isDone ? ["#00C853", "#007c34"] : prog >= 50 ? ["#FBC824", "#e6a800"] : [ACCENT, "#6b0010"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, { width: `${prog}%` as any }]}
                />
              </View>
            </View>
          );
        }}
      />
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
  filterScroll: { marginBottom: 10, maxHeight: 44 },
  filterPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  filterText: { fontSize: 12, color: "#A0A0A0", fontWeight: "600" },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, borderColor: "rgba(145,4,18,0.25)", padding: 14, marginBottom: 12, overflow: "hidden" },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  courseIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 14, fontWeight: "700", color: "#FFFFFF", marginBottom: 6 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  catBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  catText: { fontSize: 10, fontWeight: "700" },
  duration: { fontSize: 11, color: "#9E9E9E" },
  doneBadge: { padding: 2 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  progressLabel: { fontSize: 11, color: "#9E9E9E", fontWeight: "600" },
  progressPct: { fontSize: 11, fontWeight: "800" },
  progressBg: { height: 6, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
});

export default LearningScreen;
