import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockAnnouncements } from "../../data/mockData";

const AnnouncementsScreen = () => {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Announcements</Text>
      </View>
      <FlatList
        data={mockAnnouncements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.badge, { backgroundColor: ADMIN_THEME.light }]}>
                <Text style={[styles.badgeText, { color: ADMIN_THEME.primary }]}>{item.category}</Text>
              </View>
              <Text style={styles.date}>{item.date}</Text>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.desc}>{item.description}</Text>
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
  card: { backgroundColor: "#FFFFFF", marginHorizontal: 16, marginBottom: 10, padding: 14, borderRadius: 8, elevation: 2 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  date: { fontSize: 11, color: "#757575" },
  cardTitle: { fontSize: 15, fontWeight: "bold", color: "#212121" },
  desc: { fontSize: 13, color: "#757575", marginTop: 6 },
});

export default AnnouncementsScreen;
