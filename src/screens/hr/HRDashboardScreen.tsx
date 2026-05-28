import React from "react";
import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity } from "react-native";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import Header from "../../components/Header";
import StatCard from "../../components/StatCard";
import ActivityItem from "../../components/ActivityItem";
import AttendanceClock from "../../components/AttendanceClock";
import QuickActionButton from "../../components/QuickActionButton";
import { HR_THEME } from "../../constants/hrTheme";
import { mockActivityFeed, dashboardStats } from "../../data/mockData";

const HRDashboardScreen = () => {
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
        <Text style={[styles.menuBtn, { color: HR_THEME.primary }]}>? Menu</Text>
      </TouchableOpacity>
      <ScrollView>
        <Header
          title="Welcome back, HR"
          subtitle={today}
          primaryColor={HR_THEME.primary}
          avatarText="HU"
          userName="HR User"
          notificationCount={2}
        />
        <View style={styles.content}>
          <View style={styles.statsRow}>
            <StatCard title="EMPLOYEES" value={dashboardStats.totalEmployees} iconName="account-group" iconColor={HR_THEME.primary} iconBg={HR_THEME.light} />
            <StatCard title="PENDING LEAVES" value={dashboardStats.pendingLeaves} iconName="beach" iconColor={HR_THEME.warning} iconBg="#FFF3E0" />
          </View>
          <View style={styles.statsRow}>
            <StatCard title="ACTIVE PROJECTS" value={dashboardStats.activeProjects} iconName="briefcase" iconColor="#7B1FA2" iconBg="#F3E5F5" />
            <StatCard title="PRESENT TODAY" value={dashboardStats.presentToday} iconName="check-circle" iconColor={HR_THEME.success} iconBg="#E8F5E9" />
          </View>
          <View style={styles.statsRow}>
            <StatCard title="LOGGED IN TODAY" value={dashboardStats.loggedInToday} iconName="login" iconColor={HR_THEME.primary} iconBg={HR_THEME.light} />
            <StatCard title="LATE ARRIVALS" value={dashboardStats.lateArrivals} iconName="alert" iconColor={HR_THEME.warning} iconBg="#FFF3E0" />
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
          <AttendanceClock primaryColor={HR_THEME.primary} />
          <View style={styles.quickActions}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              <QuickActionButton label="View Payslips" iconName="file-document" iconColor={HR_THEME.primary} iconBg={HR_THEME.light} onPress={() => navigation.navigate("HR Docs")} />
              <QuickActionButton label="My Projects" iconName="briefcase" iconColor="#7B1FA2" iconBg="#F3E5F5" onPress={() => navigation.navigate("Projects")} />
              <QuickActionButton label="Timesheets" iconName="clock" iconColor="#1565C0" iconBg="#E3F2FD" onPress={() => navigation.navigate("Timesheets")} />
              <QuickActionButton label="Shifts" iconName="calendar" iconColor={HR_THEME.warning} iconBg="#FFF3E0" onPress={() => navigation.navigate("Shifts")} />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: HR_THEME.background },
  menuRow: { paddingHorizontal: 16, paddingTop: 8, backgroundColor: "#FFFFFF" },
  menuBtn: { fontSize: 14, fontWeight: "600" },
  content: { padding: 16 },
  statsRow: { flexDirection: "row", marginBottom: 8 },
  activityContainer: { backgroundColor: "#FFFFFF", borderRadius: 8, elevation: 2, marginBottom: 16, marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#212121", padding: 16, paddingBottom: 8 },
  quickActions: { backgroundColor: "#FFFFFF", borderRadius: 8, elevation: 2, marginTop: 16 },
  quickActionsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 8, paddingBottom: 16 },
});

export default HRDashboardScreen;
