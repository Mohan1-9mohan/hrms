import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";

const moreItems = [
  { label: "Timesheets", screen: "Timesheets" },
  { label: "Shifts", screen: "Shifts" },
  { label: "Projects", screen: "Projects" },
  { label: "Announcements", screen: "Announcements" },
  { label: "Performance", screen: "Performance" },
  { label: "Learning", screen: "Learning" },
  { label: "HR Docs", screen: "HR Docs" },
  { label: "Holidays", screen: "Holidays" },
];

const MoreScreen = () => {
  const navigation = useNavigation<any>();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>More</Text>
      </View>
      <Text style={styles.subtitle}>Access additional admin modules</Text>
      <View style={styles.grid}>
        {moreItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.card}
            onPress={() => navigation.navigate(item.screen)}
          >
            <View style={[styles.iconCircle, { backgroundColor: ADMIN_THEME.light }]}>
              <Text style={[styles.iconText, { color: ADMIN_THEME.primary }]}>{item.label.charAt(0)}</Text>
            </View>
            <Text style={styles.cardLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  header: { flexDirection: "row", alignItems: "center", padding: 16, backgroundColor: "#FFFFFF" },
  menuBtn: { fontSize: 24, marginRight: 12 },
  title: { fontSize: 20, fontWeight: "bold", color: "#212121" },
  subtitle: { fontSize: 13, color: "#757575", paddingHorizontal: 16, marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", padding: 8 },
  card: { width: "46%", backgroundColor: "#FFFFFF", margin: "2%", padding: 16, borderRadius: 8, alignItems: "center", elevation: 2 },
  iconCircle: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  iconText: { fontSize: 18, fontWeight: "bold" },
  cardLabel: { fontSize: 13, fontWeight: "600", color: "#212121", textAlign: "center" },
});

export default MoreScreen;
