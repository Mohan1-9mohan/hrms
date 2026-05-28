import React from "react";
import { View, Text, StyleSheet, FlatList, ScrollView } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { TouchableOpacity } from "react-native";
import Header from "../../components/Header";
import StatCard from "../../components/StatCard";
import ActivityItem from "../../components/ActivityItem";
import AttendanceClock from "../../components/AttendanceClock";
import QuickActionButton from "../../components/QuickActionButton";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { mockActivityFeed, dashboardStats } from "../../data/mockData";

const AdminDashboardScreen = () => {
  const navigation = useNavigation<any>();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.menuRow} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
        <Text style={[styles.menuBtn, { color: ADMIN_THEME.primary }]}>? Menu</Text>
      </TouchableOpacity>
      <ScrollView>
        <Header
          title="Welcome back, Admin"
          subtitle={today}
          primaryColor={ADMIN_THEME.primary}
          avatarText="AU"
          userName="Admin User"
          notificationCount={3}
        />
        <View style={styles.content}>
          <View style={styles.statsRow}>
            <StatCard title="LOGGED IN TODAY" value={dashboardStats.loggedInToday} iconName="login" iconColor={ADMIN_THEME.primary} iconBg={ADMIN_THEME.light} />
            <StatCard title="LATE ARRIVALS" value={dashboardStats.lateArrivals} iconName="alert" iconColor={ADMIN_THEME.warning} iconBg="#FFF3E0" />
            <StatCard title="NOT YET LOGGED IN" value={dashboardStats.notYetLoggedIn} iconName="account-off" iconColor="#757575" iconBg="#F5F5F5" />
          </View>
          <View style={styles.activityContainer}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <FlatList
              data={mockActivityFeed}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ActivityItem message={item.message} time={item.time} status={item.status} />
              )}
              scrollEnabled={false}
            />
          </View>
          <AttendanceClock primaryColor={ADMIN_THEME.primary} />
          <View style={styles.quickActions}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              <QuickActionButton label="View Payslips" iconName="file-document" iconColor={ADMIN_THEME.primary} iconBg={ADMIN_THEME.light} onPress={() => navigation.navigate("HR Docs")} />
              <QuickActionButton label="My Projects" iconName="briefcase" iconColor="#7B1FA2" iconBg="#F3E5F5" onPress={() => navigation.navigate("Projects")} />
              <QuickActionButton label="Timesheets" iconName="clock" iconColor="#1565C0" iconBg="#E3F2FD" onPress={() => navigation.navigate("Timesheets")} />
              <QuickActionButton label="Shifts" iconName="calendar" iconColor={ADMIN_THEME.warning} iconBg="#FFF3E0" onPress={() => navigation.navigate("Shifts")} />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: ADMIN_THEME.background },
  menuRow: { paddingHorizontal: 16, paddingTop: 8, backgroundColor: "#FFFFFF" },
  menuBtn: { fontSize: 14, fontWeight: "600" },
  content: { padding: 16 },
  statsRow: { flexDirection: "row", marginBottom: 16 },
  activityContainer: { backgroundColor: "#FFFFFF", borderRadius: 8, elevation: 2, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#212121", padding: 16, paddingBottom: 8 },
  quickActions: { backgroundColor: "#FFFFFF", borderRadius: 8, elevation: 2, marginTop: 16 },
  quickActionsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 8, paddingBottom: 16 },
});

export default AdminDashboardScreen;
