import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockPerformanceReviews } from "../../data/mockData";

const PerformanceScreen = () => {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Performance</Text>
      </View>
      <FlatList
        data={mockPerformanceReviews}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.employeeName}</Text>
            <Text style={styles.role}>{item.role}</Text>
            <Text style={styles.stars}>{"★".repeat(Math.floor(item.rating))}{"☆".repeat(5 - Math.floor(item.rating))} ({item.rating})</Text>
            <Text style={styles.comment}>{item.comment}</Text>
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
  name: { fontSize: 15, fontWeight: "bold" },
  role: { fontSize: 12, color: "#757575", marginTop: 2 },
  stars: { fontSize: 14, color: "#FB8C00", marginTop: 6 },
  comment: { fontSize: 13, color: "#424242", marginTop: 8 },
});

export default PerformanceScreen;
