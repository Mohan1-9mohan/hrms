import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { HR_THEME } from "../../constants/hrTheme";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const moreItems = [
  { label: "HR Agent", screen: "HRAgent" },
  { label: "Timesheets", screen: "Timesheets" },
  { label: "Shifts", screen: "Shifts" },
  { label: "Projects", screen: "Projects" },
  { label: "Announcements", screen: "Announcements" },
  { label: "Performance", screen: "Performance" },
  { label: "Learning", screen: "Learning" },
  { label: "HR Docs", screen: "HR Docs" },
  { label: "Holidays", screen: "Holidays" },
];

const HRMoreScreen = () => {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#000a1a", "#000814", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>More</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80, zIndex: 2 }}>
        <Text style={styles.subtitle}>Access additional HR modules</Text>
        <View style={styles.grid}>
          {moreItems.map((item) => (
            <TouchableOpacity
              key={item.screen}
              style={styles.card}
              onPress={() => { if (item.screen === "HRAgent") { navigation.getParent()?.navigate("HRAgent"); } else { navigation.navigate(item.screen); } }}
            >
              <View style={[styles.iconCircle, { borderColor: HR_THEME.primary }]}>
                <Text style={[styles.iconText, { color: "#FFFFFF" }]}>{item.label.charAt(0)}</Text>
              </View>
              <Text style={styles.cardLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0D0D" },
  orb1: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 999,
    backgroundColor: "rgba(3, 67, 168, 0.25)",
    top: -80,
    right: -60,
  },
  orb2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: "rgba(3, 67, 168, 0.15)",
    bottom: 100,
    left: -60,
  },
  header: { flexDirection: "row", alignItems: "center", padding: 16, paddingTop: 20, zIndex: 2 },
  title: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF", marginLeft: 12 },
  subtitle: { fontSize: 13, color: "#A0A0A0", paddingHorizontal: 16, marginBottom: 12, marginTop: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", padding: 8 },
  card: {
    width: "46%",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    margin: "2%",
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  iconText: { fontSize: 18, fontWeight: "bold" },
  cardLabel: { fontSize: 13, fontWeight: "600", color: "#FFFFFF", textAlign: "center" },
});

export default HRMoreScreen;
