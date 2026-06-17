import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useSelector, shallowEqual } from "react-redux";
import { RootState } from "../../store";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { ShiftAssignment } from "../../types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const ShiftsScreen = () => {
  const navigation = useNavigation<any>();
  const shifts = useSelector((state: RootState) => state.shifts?.list ?? [], shallowEqual);
  const morning = shifts.filter((s) => s.shiftType === "Morning");
  const evening = shifts.filter((s) => s.shiftType === "Evening");
  const night = shifts.filter((s) => s.shiftType === "Night");

  const renderSection = (title: string, items: ShiftAssignment[], color: string) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
      {items.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.name}>{item.employeeName}</Text>
          <Text style={styles.time}>{item.startTime} - {item.endTime}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#120808", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Shifts</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 80, zIndex: 2 }} showsVerticalScrollIndicator={false}>
        {renderSection("Morning Shift", morning, "#00C853")}
        {renderSection("Evening Shift", evening, "#FF6F00")}
        {renderSection("Night Shift", night, "#90caf9")}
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
    backgroundColor: "rgba(145, 4, 18, 0.25)",
    top: -80,
    right: -60,
  },
  orb2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: "rgba(145, 4, 18, 0.15)",
    bottom: 100,
    left: -60,
  },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, paddingTop: 20, zIndex: 2 },
  title: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF", marginLeft: 12 },
  section: { margin: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    marginBottom: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  name: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  time: { fontSize: 12, color: "#A0A0A0", marginTop: 4 },
});

export default ShiftsScreen;


