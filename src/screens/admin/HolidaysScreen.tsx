import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockHolidays } from "../../data/mockData";

const HolidaysScreen = () => {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Holidays</Text>
      </View>
      <FlatList
        data={mockHolidays}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.date}>{item.date} • {item.day}</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16, backgroundColor: "#FFFFFF" },
  menuBtn: { fontSize: 22, marginRight: 12 },
  title: { fontSize: 20, fontWeight: "bold" },
  card: { backgroundColor: "#FFFFFF", marginHorizontal: 16, marginBottom: 8, padding: 14, borderRadius: 8, elevation: 2 },
  name: { fontSize: 15, fontWeight: "bold" },
  date: { fontSize: 12, color: "#757575", marginTop: 4 },
});

export default HolidaysScreen;
