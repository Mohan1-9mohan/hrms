import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../store";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { logoutUser } from "../store/slices/authSlice";
import { ADMIN_THEME } from "../constants/adminTheme";
import { LinearGradient } from "expo-linear-gradient";
import AnimatedOrb from "../components/AnimatedOrb";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import AdminProfileScreen from "../screens/admin/AdminProfileScreen";
import EmployeesScreen from "../screens/admin/EmployeesScreen";
import AttendanceScreen from "../screens/admin/AttendanceScreen";
import LeaveScreen from "../screens/admin/LeaveScreen";
import MoreScreen from "../screens/admin/MoreScreen";
import TimesheetsScreen from "../screens/admin/TimesheetsScreen";
import ShiftsScreen from "../screens/admin/ShiftsScreen";
import ProjectsScreen from "../screens/admin/ProjectsScreen";
import AnnouncementsScreen from "../screens/admin/AnnouncementsScreen";
import PerformanceScreen from "../screens/admin/PerformanceScreen";
import LearningScreen from "../screens/admin/LearningScreen";
import HRDocsScreen from "../screens/admin/HRDocsScreen";
import HolidaysScreen from "../screens/admin/HolidaysScreen";
import PayrollScreen from "../screens/admin/PayrollScreen";
import AssetsScreen from "../screens/admin/AssetsScreen";
import AgentScreen from "../screens/admin/AgentScreen";
import AdminHRDeskScreen from "../screens/admin/AdminHRDeskScreen";

const ACCENT = "#910412";
const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

const drawerScreens = [
  { name: "Timesheets", icon: "clock-outline", component: TimesheetsScreen },
  { name: "Shifts", icon: "calendar-clock", component: ShiftsScreen },
  { name: "Projects", icon: "briefcase-outline", component: ProjectsScreen },
  { name: "Announcements", icon: "bullhorn-outline", component: AnnouncementsScreen },
  { name: "Performance", icon: "chart-line", component: PerformanceScreen },
  { name: "Learning", icon: "school-outline", component: LearningScreen },
  { name: "HR Docs", icon: "file-document-outline", component: HRDocsScreen },
  { name: "Holidays", icon: "calendar-star", component: HolidaysScreen },
  { name: "Payroll", icon: "cash-multiple", component: PayrollScreen },
  { name: "Assets", icon: "package-variant-closed", component: AssetsScreen },
  { name: "HR Agent", icon: "robot-outline", component: AgentScreen },
  { name: "HR Desk", icon: "headset", component: AdminHRDeskScreen },
];

const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: ACCENT,
      tabBarInactiveTintColor: "#757575",
      tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      tabBarIcon: ({ color, size, focused }) => {
        const icons: Record<string, string> = {
          Tab_Dashboard: "view-dashboard",
          Tab_Employees: "account-group-outline",
          Tab_Attendance: "calendar-check",
          Tab_Leave: "beach",
          More: "dots-horizontal",
        };
        return (
          <View style={styles.tabIconWrapper}>
            <MaterialCommunityIcons
              name={(icons[route.name] || "circle") as any}
              size={focused ? size + 2 : size}
              color={color}
            />
            {focused && (
              <View style={[styles.activeIndicator, { backgroundColor: ACCENT, shadowColor: ACCENT }]} />
            )}
          </View>
        );
      },
    })}
  >
    <Tab.Screen name="Tab_Dashboard" component={AdminDashboardScreen} options={{ title: "Dashboard" }} />
    <Tab.Screen name="Tab_Employees" component={EmployeesScreen} options={{ title: "Employees" }} />
    <Tab.Screen name="Tab_Attendance" component={AttendanceScreen} options={{ title: "Attendance" }} />
    <Tab.Screen name="Tab_Leave" component={LeaveScreen} options={{ title: "Leave" }} />
    <Tab.Screen name="More" component={MoreScreen} />
  </Tab.Navigator>
);

const CustomDrawer = (props: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const activeRoute = props.state.routes[props.state.index]?.name;

  return (
    <View style={styles.drawerContainer}>
      <LinearGradient
        colors={["#1a0000", "#0D0D0D", "#1a0005"]}
        style={StyleSheet.absoluteFillObject}
      />
      <AnimatedOrb style={styles.drawerOrb} />

      <View style={[styles.drawerHeader, { paddingTop: insets.top + 24 }]}>
        <View style={[styles.logoCircle, { borderColor: ACCENT }]}>
          <Text style={styles.logoText}>WZ</Text>
        </View>
        <Text style={styles.appName}>Whizzon HRMS</Text>
        <Text style={styles.portalLabel}>ADMIN PORTAL</Text>
      </View>

      <ScrollView style={styles.drawerItems} showsVerticalScrollIndicator={false}>

        {/* Home */}
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "MainTabs" && styles.drawerItemActive]}
          onPress={() => props.navigation.navigate("MainTabs")}
        >
          <MaterialCommunityIcons name="home-outline" size={20} color={activeRoute === "MainTabs" ? "#FFFFFF" : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "MainTabs" && styles.drawerItemTextActive]}>Home</Text>
        </TouchableOpacity>

        {/* Profile */}
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "Profile" && styles.drawerItemActive]}
          onPress={() => props.navigation.navigate("Profile")}
        >
          <MaterialCommunityIcons name="account-circle-outline" size={20} color={activeRoute === "Profile" ? "#FFFFFF" : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "Profile" && styles.drawerItemTextActive]}>My Profile</Text>
        </TouchableOpacity>

        {/* Dashboard */}
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "Dashboard" && styles.drawerItemActive]}
          onPress={() => props.navigation.navigate("MainTabs")}
        >
          <MaterialCommunityIcons name="view-dashboard" size={20} color={activeRoute === "Dashboard" ? "#FFFFFF" : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "Dashboard" && styles.drawerItemTextActive]}>Dashboard</Text>
        </TouchableOpacity>

        {/* Employees */}
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "Employees" && styles.drawerItemActive]}
          onPress={() => props.navigation.navigate("Employees")}
        >
          <MaterialCommunityIcons name="account-group-outline" size={20} color={activeRoute === "Employees" ? "#FFFFFF" : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "Employees" && styles.drawerItemTextActive]}>Employees</Text>
        </TouchableOpacity>

        {/* Attendance */}
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "Attendance" && styles.drawerItemActive]}
          onPress={() => props.navigation.navigate("Attendance")}
        >
          <MaterialCommunityIcons name="calendar-check" size={20} color={activeRoute === "Attendance" ? "#FFFFFF" : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "Attendance" && styles.drawerItemTextActive]}>Attendance</Text>
        </TouchableOpacity>

        {/* Leave */}
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "Leave" && styles.drawerItemActive]}
          onPress={() => props.navigation.navigate("Leave")}
        >
          <MaterialCommunityIcons name="beach" size={20} color={activeRoute === "Leave" ? "#FFFFFF" : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "Leave" && styles.drawerItemTextActive]}>Leave</Text>
        </TouchableOpacity>

        {/* Dynamic drawer screens (includes HR Desk) */}
        {drawerScreens.map((item) => {
          const isActive = activeRoute === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.drawerItem, isActive && styles.drawerItemActive]}
              onPress={() => props.navigation.navigate(item.name)}
            >
              <MaterialCommunityIcons name={item.icon as any} size={20} color={isActive ? "#FFFFFF" : "#757575"} />
              <Text style={[styles.drawerItemText, isActive && styles.drawerItemTextActive]}>{item.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.drawerFooter}>
        <View style={styles.footerLeft}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>AD</Text>
          </View>
          <View>
            <View style={styles.footerNameRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.footerName}>Administrator</Text>
            </View>
            <Text style={styles.footerRole}>Admin User</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => dispatch(logoutUser())}
        >
          <MaterialCommunityIcons name="power" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const AdminNavigator = () => (
  <Drawer.Navigator
    drawerContent={(props) => <CustomDrawer {...props} />}
    screenOptions={{ headerShown: false }}
  >
    <Drawer.Screen name="MainTabs" component={AdminTabs} options={{ title: "Home" }} />
    <Drawer.Screen name="Profile" component={AdminProfileScreen} />
    <Drawer.Screen name="Dashboard" component={AdminDashboardScreen} />
    <Drawer.Screen name="Employees" component={EmployeesScreen} />
    <Drawer.Screen name="Attendance" component={AttendanceScreen} />
    <Drawer.Screen name="Leave" component={LeaveScreen} />
    {drawerScreens.map((item) => (
      <Drawer.Screen key={item.name} name={item.name} component={item.component} />
    ))}
  </Drawer.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "rgba(10, 10, 10, 0.85)",
    borderTopColor: "rgba(255, 255, 255, 0.12)",
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 6,
    elevation: 8,
  },
  tabIconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    height: "100%",
    width: "100%",
  },
  activeIndicator: {
    position: "absolute",
    bottom: -6,
    width: 24,
    height: 3,
    borderRadius: 1.5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  drawerContainer: { flex: 1, backgroundColor: "#0D0D0D" },
  drawerOrb: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(145, 4, 18, 0.2)",
    top: 50,
    left: -40,
  },
  drawerHeader: {
    padding: 24,
    paddingTop: 48,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(145, 4, 18, 0.3)",
    backgroundColor: "rgba(145, 4, 18, 0.05)",
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(145, 4, 18, 0.2)",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  logoText: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  appName: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  portalLabel: { color: "#910412", fontSize: 12, marginTop: 4, fontWeight: "700", letterSpacing: 2 },
  drawerItems: { flex: 1, paddingTop: 8 },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 8,
    marginVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  drawerItemActive: {
    backgroundColor: "rgba(145, 4, 18, 0.25)",
    borderColor: "rgba(145, 4, 18, 0.4)",
  },
  drawerItemText: { marginLeft: 12, fontSize: 14, color: "#A0A0A0", fontWeight: "500" },
  drawerItemTextActive: { color: "#FFFFFF", fontWeight: "700" },
  drawerFooter: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(145, 4, 18, 0.3)",
    backgroundColor: "rgba(145, 4, 18, 0.1)",
  },
  footerLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(145, 4, 18, 0.4)",
    borderWidth: 1.5,
    borderColor: "#910412",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  footerNameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#00C853" },
  footerName: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  footerRole: { color: "rgba(255,255,255,0.5)", fontSize: 11, marginTop: 2 },
  logoutBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: "rgba(145, 4, 18, 0.3)",
    borderWidth: 1.5,
    borderColor: "#910412",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AdminNavigator;