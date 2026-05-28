import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { logoutUser } from "../store/slices/authSlice";
import { HR_THEME } from "../constants/hrTheme";
import HRDashboardScreen from "../screens/hr/HRDashboardScreen";
import HREmployeesScreen from "../screens/hr/HREmployeesScreen";
import HRAttendanceScreen from "../screens/hr/HRAttendanceScreen";
import HRLeaveScreen from "../screens/hr/HRLeaveScreen";
import HRMoreScreen from "../screens/hr/HRMoreScreen";
import HRTimesheetsScreen from "../screens/hr/HRTimesheetsScreen";
import HRShiftsScreen from "../screens/hr/HRShiftsScreen";
import HRProjectsScreen from "../screens/hr/HRProjectsScreen";
import HRAnnouncementsScreen from "../screens/hr/HRAnnouncementsScreen";
import HRPerformanceScreen from "../screens/hr/HRPerformanceScreen";
import HRLearningScreen from "../screens/hr/HRLearningScreen";
import HRDocsScreen from "../screens/hr/HRDocsScreen";
import HRHolidaysScreen from "../screens/hr/HRHolidaysScreen";

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

const drawerScreens = [
  { name: "Dashboard", icon: "view-dashboard", component: HRDashboardScreen },
  { name: "Employees", icon: "account-group-outline", component: HREmployeesScreen },
  { name: "Attendance", icon: "calendar-check", component: HRAttendanceScreen },
  { name: "Leave", icon: "beach", component: HRLeaveScreen },
  { name: "Timesheets", icon: "clock-outline", component: HRTimesheetsScreen },
  { name: "Shifts", icon: "calendar-clock", component: HRShiftsScreen },
  { name: "Projects", icon: "briefcase-outline", component: HRProjectsScreen },
  { name: "Announcements", icon: "bullhorn-outline", component: HRAnnouncementsScreen },
  { name: "Performance", icon: "chart-line", component: HRPerformanceScreen },
  { name: "Learning", icon: "school-outline", component: HRLearningScreen },
  { name: "HR Docs", icon: "file-document-outline", component: HRDocsScreen },
  { name: "Holidays", icon: "calendar-star", component: HRHolidaysScreen },
];

const HRTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: HR_THEME.primary,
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
    <Tab.Screen name="Dashboard" component={HRDashboardScreen} />
    <Tab.Screen name="Employees" component={HREmployeesScreen} />
    <Tab.Screen name="Attendance" component={HRAttendanceScreen} />
    <Tab.Screen name="Leave" component={HRLeaveScreen} />
    <Tab.Screen name="More" component={HRMoreScreen} />
  </Tab.Navigator>
);

const CustomDrawer = (props: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const activeRoute = props.state.routes[props.state.index]?.name;

  return (
    <View style={styles.drawerContainer}>
      <View style={[styles.drawerHeader, { backgroundColor: HR_THEME.primary }]}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>WZ</Text>
        </View>
        <Text style={styles.appName}>Whizzon HRMS</Text>
        <Text style={styles.portalLabel}>{HR_THEME.portalLabel}</Text>
      </View>
      <ScrollView style={styles.drawerItems}>
        <TouchableOpacity
          style={[styles.drawerItem, activeRoute === "MainTabs" && { backgroundColor: HR_THEME.activeItemBg }]}
          onPress={() => props.navigation.navigate("MainTabs")}
        >
          <MaterialCommunityIcons name="home-outline" size={20} color={activeRoute === "MainTabs" ? HR_THEME.activeItemText : "#757575"} />
          <Text style={[styles.drawerItemText, activeRoute === "MainTabs" && { color: HR_THEME.activeItemText }]}>Home (Tabs)</Text>
        </TouchableOpacity>
        {drawerScreens.map((item) => {
          const isActive = activeRoute === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.drawerItem, isActive && { backgroundColor: HR_THEME.activeItemBg }]}
              onPress={() => props.navigation.navigate(item.name)}
            >
              <MaterialCommunityIcons name={item.icon as any} size={20} color={isActive ? HR_THEME.activeItemText : "#757575"} />
              <Text style={[styles.drawerItemText, isActive && { color: HR_THEME.activeItemText }]}>{item.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <View style={styles.drawerFooter}>
        <View style={[styles.dot, { backgroundColor: HR_THEME.primary }]} />
        <Text style={styles.footerText}>HR Manager</Text>
        <TouchableOpacity onPress={() => dispatch(logoutUser())} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const HRNavigator = () => (
  <Drawer.Navigator
    drawerContent={(props) => <CustomDrawer {...props} />}
    screenOptions={{ headerShown: false }}
  >
    <Drawer.Screen name="MainTabs" component={HRTabs} options={{ title: "Home" }} />
    {drawerScreens.map((item) => (
      <Drawer.Screen key={item.name} name={item.name} component={item.component} />
    ))}
  </Drawer.Navigator>
);

const styles = StyleSheet.create({
  drawerContainer: { flex: 1, backgroundColor: HR_THEME.sidebarBg },
  drawerHeader: { padding: 24, paddingTop: 48, alignItems: "center" },
  logoCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: "rgba(255,255,255,0.3)", alignItems: "center", justifyContent: "center", marginBottom: 8 },
  logoText: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  appName: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  portalLabel: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 4 },
  drawerItems: { flex: 1, paddingTop: 8 },
  drawerItem: { flexDirection: "row", alignItems: "center", paddingVertical: 12, paddingHorizontal: 16, marginHorizontal: 8, marginVertical: 2, borderRadius: 8 },
  drawerItemText: { marginLeft: 12, fontSize: 14, color: "#757575", fontWeight: "500" },
  drawerFooter: { flexDirection: "row", alignItems: "center", padding: 16, borderTopWidth: 1, borderTopColor: HR_THEME.border },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  footerText: { flex: 1, fontSize: 14, color: HR_THEME.textPrimary },
  logoutBtn: { padding: 4 },
  logoutText: { color: HR_THEME.danger, fontWeight: "600" },
});

export default HRNavigator;
