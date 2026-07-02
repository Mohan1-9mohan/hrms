import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { mockHRDocuments } from "../../data/mockData";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import { useTheme } from "../../context/ThemeContext";

const HR_ACCENT = "#0343a8";

const categories = ["All", "Policies", "Templates", "Forms"];

const HRDocsScreen = () => {
  const navigation = useNavigation<any>();
  const [category, setCategory] = useState("All");
  const filtered = category === "All" ? mockHRDocuments : mockHRDocuments.filter((d) => d.category === category);
  const { resolvedMode } = useTheme();
  const isLight = resolvedMode === "light";

  const C = {
    bg: isLight ? "#F5F5F7" : "#0D0D0D",
    gradient: isLight
      ? (["#EAF1FB", "#F0F4FF", "#F5F5F7"] as const)
      : (["#000a1a", "#000814", "#0D0D0D"] as const),
    orb1: isLight ? "rgba(3, 67, 168, 0.12)" : "rgba(3, 67, 168, 0.25)",
    orb2: isLight ? "rgba(3, 67, 168, 0.08)" : "rgba(3, 67, 168, 0.15)",
    menuIconColor: isLight ? "#1A1A1A" : "#FFFFFF",
    textPrimary: isLight ? "#1A1A1A" : "#FFFFFF",
    textSecondary: isLight ? "#5A5A5A" : "#A0A0A0",
    catPillBg: isLight ? "rgba(0,0,0,0.04)" : "rgba(255, 255, 255, 0.05)",
    catPillBorder: isLight ? "rgba(0,0,0,0.10)" : "rgba(255, 255, 255, 0.12)",
    catTextActive: "#FFFFFF",
    cardBg: isLight ? "#FFFFFF" : "rgba(255, 255, 255, 0.05)",
    cardBorder: isLight ? "rgba(3,67,168,0.18)" : "rgba(255, 255, 255, 0.12)",
    cardShadow: isLight ? "rgba(0,0,0,0.08)" : "#000000",
    badgeBg: isLight ? "rgba(3,67,168,0.08)" : "rgba(255, 255, 255, 0.05)",
    badgeBorder: isLight ? "rgba(3,67,168,0.25)" : "rgba(3, 67, 168, 0.4)",
    badgeText: isLight ? "#0343a8" : "#FFFFFF",
  };

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      <LinearGradient
        colors={C.gradient as any}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={[styles.orb1, { backgroundColor: C.orb1 }]} />
      <AnimatedOrb style={[styles.orb2, { backgroundColor: C.orb2 }]} />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color={C.menuIconColor} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: C.textPrimary }]}>HR Documents</Text>
      </View>

      <View style={{ maxHeight: 56, zIndex: 2 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {categories.map((c) => (
            <TouchableOpacity key={c} style={[styles.catPill, { backgroundColor: C.catPillBg, borderColor: C.catPillBorder }, category === c && { backgroundColor: HR_ACCENT }]} onPress={() => setCategory(c)}>
              <Text style={[styles.catText, { color: C.textSecondary }, category === c && [styles.catTextActive, { color: C.catTextActive }]]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: C.cardBg, borderColor: C.cardBorder, shadowColor: C.cardShadow }]}>
            <Text style={[styles.name, { color: C.textPrimary }]}>{item.title}</Text>
            <View style={styles.row}>
              <View style={[styles.badge, { backgroundColor: C.badgeBg, borderColor: C.badgeBorder }]}>
                <Text style={[styles.badgeText, { color: C.badgeText }]}>{item.category}</Text>
              </View>
              <Text style={[styles.date, { color: C.textSecondary }]}>Updated {item.updatedAt}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  orb1: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 999,
    top: -80,
    right: -60,
  },
  orb2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 999,
    bottom: 100,
    left: -60,
  },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, paddingTop: 20, zIndex: 2 },
  title: { fontSize: 20, fontWeight: "bold", marginLeft: 12 },
  catRow: { padding: 12, zIndex: 2 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  catText: { fontWeight: "600", fontSize: 12 },
  catTextActive: {},
  list: { paddingBottom: 80, zIndex: 2 },
  card: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  name: { fontSize: 14, fontWeight: "bold" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: { fontSize: 11, fontWeight: "700" },
  date: { fontSize: 11 },
});

export default HRDocsScreen;
