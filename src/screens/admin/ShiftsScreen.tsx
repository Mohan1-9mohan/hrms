import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockShifts } from "../../data/mockData";

const ShiftsScreen = () => {
  const navigation = useNavigation<any>();
  const morning = mockShifts.filter((s) => s.shiftType === "Morning");
  const evening = mockShifts.filter((s) => s.shiftType === "Evening");
  const night = mockShifts.filter((s) => s.shiftType === "Night");

  const renderSection = (title: string, items: typeof mockShifts, color: string) => (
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
    <ScrollView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Shifts</Text>
      </View>
      {renderSection("Morning Shift", morning, ADMIN_THEME.success)}
      {renderSection("Evening Shift", evening, ADMIN_THEME.warning)}
      {renderSection("Night Shift", night, "#5E35B1")}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, backgroundColor: "#FFFFFF" },
  menuBtn: { fontSize: 22, marginRight: 12 },
  title: { fontSize: 20, fontWeight: "bold" },
  section: { margin: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  card: { backgroundColor: "#FFFFFF", padding: 12, borderRadius: 8, marginBottom: 6, elevation: 1 },
  name: { fontSize: 14, fontWeight: "600" },
  time: { fontSize: 12, color: "#757575", marginTop: 2 },
});

export default ShiftsScreen;
