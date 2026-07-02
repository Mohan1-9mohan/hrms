import HRAgentScreen from "../screens/hr/HRAgentScreen";
import React from "react";
import HRProfileScreen from "../screens/hr/HRProfileScreen";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";
import { LinearGradient } from "expo-linear-gradient";
import { logoutUser } from "../store/slices/authSlice";
import { AppDispatch } from "../store";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HRDashboardScreen from "../screens/hr/HRDashboardScreen";
import HREmployeesScreen from "../screens/hr/HREmployeesScreen";
import HRAssetsScreen from "../screens/hr/HRAssetsScreen";
import HRAttendanceScreen from "../screens/hr/HRAttendanceScreen";
import HRLeaveScreen from "../screens/hr/HRLeaveScreen";
import HRPayrollScreen from "../screens/hr/HRPayrollScreen";
import HRTimesheetsScreen from "../screens/hr/HRTimesheetsScreen";
import HRShiftsScreen from "../screens/hr/HRShiftsScreen";
import HRProjectsScreen from "../screens/hr/HRProjectsScreen";
import HRAnnouncementsScreen from "../screens/hr/HRAnnouncementsScreen";
import HRPerformanceScreen from "../screens/hr/HRPerformanceScreen";
import HRLearningScreen from "../screens/hr/HRLearningScreen";
import HRDocsScreen from "../screens/hr/HRDocsScreen";
import HRMoreScreen from "../screens/hr/HRMoreScreen";
import HRHolidaysScreen from "../screens/hr/HRHolidaysScreen";
import HRDeskScreen from "../screens/hr/HRDeskScreen";

const ACCENT = "#0343a8";
const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

const MAIN_ITEMS = [
  { name: "HomeTabs", label: "Home", icon: "view-grid" },
];

const HR_TOOLS_ITEMS = [
  { name: "HRAgent", label: "HRAgent", icon: "robot-outline" },
  { name: "Attendance", label: "Attendance", icon: "calendar-check" },
  { name: "Assets", label: "Assets", icon: "package-variant-closed" },
  { name: "Leave", label: "Leave", icon: "transfer" },
  { name: "Payroll", label: "Payroll", icon: "cash-multiple" },
  { name: "Timesheets", label: "Timesheets", icon: "clock-outline" },
  { name: "Shifts", label: "Shifts", icon: "calendar-month" },
  { name: "Holidays", label: "Holidays", icon: "gift-outline" },
  { name: "Announcements", label: "Announcements", icon: "bullhorn-outline" },
  { name: "Performance", label: "Performance", icon: "trending-up" },
  { name: "Learning", label: "Learning", icon: "school-outline" },
  { name: "HR Docs", label: "HR Docs", icon: "file-document-outline" },
  { name: "Projects", label: "Projects", icon: "briefcase-outline" },
  { name: "HR Desk", label: "HR Desk", icon: "headset" },
];

const NESTED_TAB_SCREENS: Record<string, string> = {
  Dashboard: "Tab_Dashboard",
  Employees: "Tab_Employees",
  Attendance: "Tab_Attendance",
  Leave: "Tab_Leave",
  More: "Tab_More",
};

const CustomDrawerContent = (props: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { state, navigation } = props;
  const insets = useSafeAreaInsets();
  const currentRoute = state.routes[state.index]?.name;

  const renderItem = (item: { name: string; label: string; icon: string; badge?: number }) => {
    const isActive = currentRoute === item.name;
    return (
      <TouchableOpacity
        key={item.name}
        style={[styles.navItem, isActive && styles.navItemActive]}
        onPress={() => {
          const tabScreen = NESTED_TAB_SCREENS[item.name];
          if (tabScreen) {
            navigation.navigate("HomeTabs", { screen: tabScreen });
          } else {
            navigation.navigate(item.name);
          }
        }}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons
          name={item.icon as any}
          size={18}
          color={isActive ? "#FFFFFF" : "rgba(255,255,255,0.75)"}
        />
        <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
          {item.label}
        </Text>
        {item.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.drawerRoot}>
      <LinearGradient
        colors={["#0343a8", "#0550c8", "#0343a8"]}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.orbTopLeft} />
      <View style={styles.orbBottomRight} />
      <View style={styles.glassOverlay} />
      <View style={styles.topShine} />

      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View style={styles.avatarRing}>
          <Text style={styles.avatarText}>WZ</Text>
        </View>
        <Text style={styles.appName}>Whizzon HRMS</Text>
        <Text style={styles.portalLabel}>HR PORTAL</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.navScroll}
      >
        <Text style={styles.sectionLabel}>MAIN</Text>
        {MAIN_ITEMS.map(renderItem)}
        <Text style={[styles.sectionLabel, { marginTop: 10 }]}>HR TOOLS</Text>
        {HR_TOOLS_ITEMS.map(renderItem)}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <View style={styles.footerAvatar}>
            <Text style={styles.footerAvatarText}>HM</Text>
          </View>
          <View>
            <View style={styles.footerNameRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.footerName}>HR Manager</Text>
            </View>
            <Text style={styles.footerRole}>HR User</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.powerBtn}
          onPress={() => dispatch(logoutUser())}
        >
          <MaterialCommunityIcons name="power" size={20} color="#F90E5C" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const HomeTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: ACCENT,
      tabBarInactiveTintColor: "rgba(255,255,255,0.4)",
      tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      tabBarIcon: ({ color, size }) => {
        const icons: Record<string, string> = {
          Tab_Dashboard: "view-dashboard",
          Tab_Employees: "account-group",
          Tab_Attendance: "calendar-check",
          Tab_Leave: "transfer",
          Tab_More: "dots-horizontal",
        };
        return (
          <MaterialCommunityIcons
            name={(icons[route.name] || "circle") as any}
            size={size}
            color={color}
          />
        );
      },
    })}
  >
    <Tab.Screen name="Tab_Dashboard" component={HRDashboardScreen} options={{ title: "Dashboard" }} />
    <Tab.Screen name="Tab_Employees" component={HREmployeesScreen} options={{ title: "Employees" }} />
    <Tab.Screen name="Tab_Attendance" component={HRAttendanceScreen} options={{ title: "Attendance" }} />
    <Tab.Screen name="Tab_Leave" component={HRLeaveScreen} options={{ title: "Leave" }} />
    <Tab.Screen name="Tab_More" component={HRMoreScreen} options={{ title: "More" }} />
  </Tab.Navigator>
);

const HRNavigator = () => (
  <Drawer.Navigator id="HRDrawer"
    drawerContent={(props) => <CustomDrawerContent {...props} />}
    screenOptions={{
      headerShown: false,
      drawerType: "front",
      swipeEnabled: true,
      drawerStyle: { width: "78%" },
      overlayColor: "rgba(0,0,0,0.5)",
    }}
  >
    <Drawer.Screen name="HomeTabs" component={HomeTabs} />
    <Drawer.Screen name="Profile" component={HRProfileScreen} />
    <Drawer.Screen name="HRAgent" component={HRAgentScreen} />
    <Drawer.Screen name="Assets" component={HRAssetsScreen} />
    <Drawer.Screen name="Timesheets" component={HRTimesheetsScreen} />
    <Drawer.Screen name="Shifts" component={HRShiftsScreen} />
    <Drawer.Screen name="Projects" component={HRProjectsScreen} />
    <Drawer.Screen name="Announcements" component={HRAnnouncementsScreen} />
    <Drawer.Screen name="Performance" component={HRPerformanceScreen} />
    <Drawer.Screen name="Learning" component={HRLearningScreen} />
    <Drawer.Screen name="HR Docs" component={HRDocsScreen} />
    <Drawer.Screen name="Holidays" component={HRHolidaysScreen} />
    <Drawer.Screen name="Payroll" component={HRPayrollScreen} />
    <Drawer.Screen name="HR Desk" component={HRDeskScreen} />
  </Drawer.Navigator>
);

const styles = StyleSheet.create({
  drawerRoot: {
    flex: 1,
    overflow: "hidden",
  },
  orbTopLeft: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(255,255,255,0.07)",
    top: -80,
    left: -60,
  },
  orbBottomRight: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(255,255,255,0.05)",
    bottom: -60,
    right: -40,
  },
  glassOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRightWidth: 1,
    borderRightColor: "rgba(255,255,255,0.22)",
  },
  topShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  header: {
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.14)",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  avatarRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.4)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  avatarText: { fontSize: 20, fontWeight: "700", color: "#FFFFFF" },
  appName: { fontSize: 15, fontWeight: "600", color: "#FFFFFF", marginBottom: 3 },
  portalLabel: {
    fontSize: 10.5,
    fontWeight: "500",
    color: "rgba(255,255,255,0.55)",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  navScroll: { paddingHorizontal: 10, paddingVertical: 10 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 1.3,
    textTransform: "uppercase",
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 2,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 10,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: "transparent",
  },
  navItemActive: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderColor: "rgba(255,255,255,0.28)",
  },
  navLabel: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "500",
    color: "rgba(255,255,255,0.75)",
  },
  navLabelActive: { color: "#FFFFFF", fontWeight: "600" },
  badge: {
    backgroundColor: "rgba(229,62,62,0.85)",
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "600" },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.13)",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  footerLeft: { flexDirection: "row", alignItems: "center", gap: 9 },
  footerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  footerAvatarText: { color: "#FFFFFF", fontSize: 11, fontWeight: "600" },
  footerNameRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  onlineDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: "#4ade80" },
  footerName: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "500" },
  footerRole: { color: "rgba(255,255,255,0.5)", fontSize: 10.5 },
  powerBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(249,14,92,0.15)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  tabBar: {
    backgroundColor: "#040d1a",
    borderTopColor: "rgba(3,67,168,0.3)",
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 6,
  },
});

export default HRNavigator;