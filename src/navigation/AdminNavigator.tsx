import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { logoutUser } from "../store/slices/authSlice";
import { ADMIN_THEME } from "../constants/adminTheme";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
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

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

const drawerScreens = [
  { name: "Dashboard", icon: "view-dashboard", component: AdminDashboardScreen },
  { name: "Employees", icon: "account-group-outline", component: EmployeesScreen },
  { name: "Attendance", icon: "calendar-check", component: AttendanceScreen },
  { name: "Leave", icon: "beach", component: LeaveScreen },
  { name: "Timesheets", icon: "clock-outline", component: TimesheetsScreen },
  { name: "Shifts", icon: "calendar-clock", component: ShiftsScreen },
  { name: "Projects", icon: "briefcase-outline", component: ProjectsScreen },
  { name: "Announcements", icon: "bullhorn-outline", component: AnnouncementsScreen },
  { name: "Performance", icon: "chart-line", component: PerformanceScreen },
  { name: "Learning", icon: "school-outline", component: LearningScreen },
  { name: "HR Docs", icon: "file-document-outline", component: HRDocsScreen },
  { name: "Holidays", icon: "calendar-star", component: HolidaysScreen },
];

const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: ADMIN_THEME.primary,
      tabBarInactiveTintColor: "#757575",
      tabBarIcon: ({ color, size }) => {
        let iconName = "view-dashboard";
        if (route.name === "Dashboard") iconName = "view-dashboard";
        else if (route.name === "Employees") iconName = "account-group-outline";
        else if (route.name === "Attendance") iconName = "calendar-check";
        else if (route.name === "Leave") iconName = "beach";
        else iconName = "dots-horizontal";
        return <MaterialCommunityIcons name={iconName as any} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
    <Tab.Screen name="Employees" component={EmployeesScreen} />
    <Tab.Screen name="Attendance" component={AttendanceScreen} />
    <Tab.Screen name="Leave" component={LeaveScreen} />
    <Tab.Screen name="More" component={MoreScreen} />
  </Tab.Navigator>
);

const CustomDrawer = (props: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const activeRoute = props.state.routes[props.state.index]?.name;

  return (
    <View style={styles.drawerContainer}>
      <View style={[styles.drawerHeader, { backgroundColor: ADMIN_THEME.primary }]}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>WZ</Text>
        </View>
        <Text style={styles.appName}>Whizzon HRMS</Text>
        <Text style={styles.portalLabel}>{ADMIN_THEME.portalLabel}</Text>
      </View>
      <ScrollView style={styles.drawerItems}>
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "MainTabs" && { backgroundColor: ADMIN_THEME.activeItemBg }]}
          onPress={() => props.navigation.navigate("MainTabs")}
        >
          <MaterialCommunityIcons name="home-outline" size={20} color={activeRoute === "MainTabs" ? ADMIN_THEME.activeItemText : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "MainTabs" && { color: ADMIN_THEME.activeItemText }]}>Home (Tabs)</Text>
        </TouchableOpacity>
        {drawerScreens.map((item) => {
          const isActive = activeRoute === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.drawerItem, isActive && { backgroundColor: ADMIN_THEME.activeItemBg }]}
              onPress={() => props.navigation.navigate(item.name)}
            >
              <MaterialCommunityIcons name={item.icon as any} size={20} color={isActive ? ADMIN_THEME.activeItemText : "#757575"} />
              <Text style={[styles.drawerItemText, isActive && { color: ADMIN_THEME.activeItemText }]}>{item.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <View style={styles.drawerFooter}>
        <View style={[styles.dot, { backgroundColor: ADMIN_THEME.primary }]} />
        <Text style={styles.footerText}>Administrator</Text>
        <TouchableOpacity onPress={() => dispatch(logoutUser())} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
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
    {drawerScreens.map((item) => (
      <Drawer.Screen key={item.name} name={item.name} component={item.component} />
    ))}
  </Drawer.Navigator>
);

const styles = StyleSheet.create({
  drawerContainer: { flex: 1, backgroundColor: ADMIN_THEME.sidebarBg },
  drawerHeader: { padding: 24, paddingTop: 48, alignItems: "center" },
  logoCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: "rgba(255,255,255,0.3)", alignItems: "center", justifyContent: "center", marginBottom: 8 },
  logoText: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  appName: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  portalLabel: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 4 },
  drawerItems: { flex: 1, paddingTop: 8 },
  drawerItem: { flexDirection: "row", alignItems: "center", paddingVertical: 12, paddingHorizontal: 16, marginHorizontal: 8, marginVertical: 2, borderRadius: 8 },
  drawerItemText: { marginLeft: 12, fontSize: 14, color: "#757575", fontWeight: "500" },
  drawerFooter: { flexDirection: "row", alignItems: "center", padding: 16, borderTopWidth: 1, borderTopColor: ADMIN_THEME.border },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  footerText: { flex: 1, fontSize: 14, color: ADMIN_THEME.textPrimary },
  logoutBtn: { padding: 4 },
  logoutText: { color: ADMIN_THEME.danger, fontWeight: "600" },
});

export default AdminNavigator;
