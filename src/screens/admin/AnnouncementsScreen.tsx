import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../../components/AnimatedOrb";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useSelector, shallowEqual } from "react-redux";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { RootState } from "../../store";

const ACCENT = "#910412";

const AnnouncementsScreen = () => {
  const navigation = useNavigation<any>();
  const announcements = useSelector(
    (state: RootState) => state.announcements?.list ?? [],
    shallowEqual
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0000", "#120808", "#0D0D0D", "#0D0D0D"]}
        locations={[0, 0.35, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Announcements</Text>
        <MaterialCommunityIcons name="bullhorn-outline" size={22} color={ACCENT} />
      </View>

      <FlatList
        data={announcements}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.category}</Text>
              </View>
              <Text style={styles.date}>{item.date}</Text>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.desc}>{item.description}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="bullhorn-outline" size={48} color={ACCENT} />
            <Text style={styles.emptyText}>No announcements yet</Text>
          </View>
        }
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    paddingTop: 20,
    zIndex: 2,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    textShadowColor: ACCENT,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
    letterSpacing: 0.5,
    marginLeft: 12,
  },
  list: { padding: 16, paddingTop: 8, zIndex: 2 },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(145, 4, 18, 0.4)",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
    textShadowColor: ACCENT,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
    letterSpacing: 1,
  },
  date: {
    fontSize: 11,
    color: "#A0A0A0",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 6,
    textShadowColor: ACCENT,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  desc: {
    fontSize: 13,
    color: "#A0A0A0",
    lineHeight: 20,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyText: {
    color: "#A0A0A0",
    fontSize: 14,
    marginTop: 12,
  },
});

export default AnnouncementsScreen;


