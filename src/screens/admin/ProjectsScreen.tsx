import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockProjects } from "../../data/mockData";

const ProjectsScreen = () => {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Projects</Text>
      </View>
      <FlatList
        data={mockProjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>Deadline: {item.deadline} • {item.status}</Text>
            <Text style={styles.team}>Team: {item.team.join(", ")}</Text>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${item.progress}%`, backgroundColor: ADMIN_THEME.primary }]} />
            </View>
            <Text style={styles.progressText}>{item.progress}% complete</Text>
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
  name: { fontSize: 16, fontWeight: "bold" },
  meta: { fontSize: 12, color: "#757575", marginTop: 4 },
  team: { fontSize: 12, color: "#424242", marginTop: 6 },
  progressBg: { height: 8, backgroundColor: "#E0E0E0", borderRadius: 4, marginTop: 10, overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 4 },
  progressText: { fontSize: 11, color: "#757575", marginTop: 4 },
});

export default ProjectsScreen;
