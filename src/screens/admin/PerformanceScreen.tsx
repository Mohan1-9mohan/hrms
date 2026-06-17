import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { mockPerformanceReviews } from "../../data/mockData";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";

const PerformanceScreen = () => {
  const navigation = useNavigation<any>();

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
        <Text style={styles.title}>Performance</Text>
      </View>

      <FlatList
        data={mockPerformanceReviews}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.employeeName}</Text>
            <Text style={styles.role}>{item.role}</Text>
            <Text style={styles.stars}>{"â˜…".repeat(Math.floor(item.rating))}{"â˜†".repeat(5 - Math.floor(item.rating))} ({item.rating})</Text>
            <Text style={styles.comment}>{item.comment}</Text>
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
  name: { fontSize: 15, fontWeight: "bold", color: "#FFFFFF" },
  role: { fontSize: 12, color: "#A0A0A0", marginTop: 2 },
  stars: { fontSize: 14, color: "#FF6F00", marginTop: 6 },
  comment: { fontSize: 13, color: "#A0A0A0", marginTop: 8 },
});

export default PerformanceScreen;


