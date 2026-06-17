import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useSelector, shallowEqual } from "react-redux";
import { RootState } from "../../store";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const ProjectsScreen = () => {
  const navigation = useNavigation<any>();
  const projects = useSelector((state: RootState) => state.projects?.list ?? [], shallowEqual);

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
        <Text style={styles.title}>Projects</Text>
      </View>

      <FlatList
        data={projects}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>Deadline: {item.deadline} â€¢ {item.status}</Text>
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
  list: { paddingBottom: 80, zIndex: 2 },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  name: { fontSize: 16, fontWeight: "bold", color: "#FFFFFF" },
  meta: { fontSize: 12, color: "#A0A0A0", marginTop: 4 },
  team: { fontSize: 12, color: "#FFFFFF", marginTop: 6, fontWeight: "500" },
  progressBg: { height: 8, backgroundColor: "rgba(255, 255, 255, 0.08)", borderRadius: 4, marginTop: 10, overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 4 },
  progressText: { fontSize: 11, color: "#A0A0A0", marginTop: 4 },
});

export default ProjectsScreen;


