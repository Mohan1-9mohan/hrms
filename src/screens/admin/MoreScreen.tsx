import React from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import AnimatedOrbs from "../../components/AnimatedOrbs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#910412";

const MORE_ITEMS = [
  { label: "Timesheets",     screen: "Timesheets",     icon: "clock-outline",          color: "#60a5fa" },
  { label: "Shifts",         screen: "Shifts",         icon: "calendar-clock",         color: "#a78bfa" },
  { label: "Projects",       screen: "Projects",       icon: "briefcase-outline",      color: "#FBC824" },
  { label: "Announcements",  screen: "Announcements",  icon: "bullhorn-outline",       color: "#f87171" },
  { label: "Performance",    screen: "Performance",    icon: "chart-line",             color: "#00C853" },
  { label: "Learning",       screen: "Learning",       icon: "school-outline",         color: "#34d399" },
  { label: "HR Docs",        screen: "HR Docs",        icon: "file-document-outline",  color: "#fbbf24" },
  { label: "Holidays",       screen: "Holidays",       icon: "calendar-star",          color: "#f472b6" },
];

const MoreScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#1a0000", "#120808", "#0D0D0D"]} style={StyleSheet.absoluteFill} />
      <AnimatedOrbs color={ACCENT} />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity
          onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}
          style={styles.menuBtn}
        >
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>More</Text>
          <Text style={styles.headerSubtitle}>Additional admin modules</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.grid}>
          {MORE_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.screen}
              style={styles.card}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.75}
            >
              <LinearGradient colors={["rgba(145,4,18,0.08)", "rgba(145,4,18,0.02)"]} style={StyleSheet.absoluteFill} />
              <View style={[styles.iconCircle, { backgroundColor: `${item.color}20` }]}>
                <MaterialCommunityIcons name={item.icon as any} size={26} color={item.color} />
              </View>
              <Text style={styles.cardLabel}>{item.label}</Text>
              <MaterialCommunityIcons name="chevron-right" size={14} color="#555" style={{ marginTop: 4 }} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 16, zIndex: 2 },
  menuBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 11, color: "#9E9E9E", marginTop: 2 },
  scroll: { paddingHorizontal: 12, paddingBottom: 40 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  card: {
    width: "46%",
    margin: "2%",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(145,4,18,0.2)",
    padding: 18,
    alignItems: "center",
    overflow: "hidden",
  },
  iconCircle: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  cardLabel: { fontSize: 13, fontWeight: "700", color: "#FFFFFF", textAlign: "center" },
});

export default MoreScreen;
