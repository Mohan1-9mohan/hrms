import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockHRDocuments } from "../../data/mockData";

const categories = ["All", "Policies", "Templates", "Forms"];

const HRDocsScreen = () => {
  const navigation = useNavigation<any>();
  const [category, setCategory] = useState("All");
  const filtered = category === "All" ? mockHRDocuments : mockHRDocuments.filter((d) => d.category === category);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>HR Documents</Text>
      </View>
      <ScrollView horizontal style={styles.catRow}>
        {categories.map((c) => (
          <TouchableOpacity key={c} style={[styles.catPill, category === c && { backgroundColor: ADMIN_THEME.primary }]} onPress={() => setCategory(c)}>
            <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.title}</Text>
            <View style={styles.row}>
              <View style={[styles.badge, { backgroundColor: ADMIN_THEME.light }]}>
                <Text style={[styles.badgeText, { color: ADMIN_THEME.primary }]}>{item.category}</Text>
              </View>
              <Text style={styles.date}>Updated {item.updatedAt}</Text>
            </View>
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
  catRow: { padding: 12, maxHeight: 56 },
  catPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: "#FFFFFF", marginRight: 8, borderWidth: 1, borderColor: "#E0E0E0" },
  catText: { color: "#757575", fontWeight: "600", fontSize: 12 },
  catTextActive: { color: "#FFFFFF" },
  card: { backgroundColor: "#FFFFFF", marginHorizontal: 16, marginBottom: 8, padding: 14, borderRadius: 8, elevation: 2 },
  name: { fontSize: 14, fontWeight: "bold" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  date: { fontSize: 11, color: "#757575" },
});

export default HRDocsScreen;
