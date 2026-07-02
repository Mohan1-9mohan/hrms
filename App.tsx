import "react-native-gesture-handler";
import React, { useEffect, useRef } from "react";
import { View, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as NavigationBar from "expo-navigation-bar";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState, AppDispatch } from "./src/store";
import { restoreSession } from "./src/store/slices/authSlice";
import { fetchAppData } from "./src/store/fetchAppData";
import { fetchNotifications } from "./src/store/slices/notificationSlice";
import HRNavigator from "./src/navigation/HRNavigator";
import AdminNavigator from "./src/navigation/AdminNavigator";
import AuthNavigator from "./src/navigation/AuthNavigator";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";

const NOTIFICATION_POLL_MS = 20000;

const RootNavigatorWrapper = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, role, restoring, user } = useSelector(
    (state: RootState) => state.auth
  );
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { theme, setPortal } = useTheme();

  useEffect(() => {
    if (role === "admin" || role === "hr") {
      setPortal(role);
    }
  }, [role]);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user?.email) {
      fetchAppData(dispatch, user.email);
      pollRef.current = setInterval(() => {
        dispatch(fetchNotifications(user.email));
      }, NOTIFICATION_POLL_MS);
    }
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [isAuthenticated, user?.email, dispatch]);

  const statusBarStyle = theme.mode === "dark" ? "light" : "dark";

  if (restoring) {
    return (
      <>
        <StatusBar style={statusBarStyle} backgroundColor={theme.background} translucent={false} />
        <View style={[styles.loading, { backgroundColor: theme.background }]} />
      </>
    );
  }
  if (!isAuthenticated) {
    return (
      <>
        <StatusBar style={statusBarStyle} backgroundColor={theme.background} translucent={false} />
        <AuthNavigator />
      </>
    );
  }
  return (
    <>
      <StatusBar style={statusBarStyle} backgroundColor={theme.background} translucent={false} />
      {role === "admin" ? <AdminNavigator /> : <HRNavigator />}
    </>
  );
};

export default function App() {
  NavigationBar.setPositionAsync("absolute");
  NavigationBar.setBackgroundColorAsync("#00000000");

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider initialPortal="hr">
          <NavigationContainer>
            <RootNavigatorWrapper />
          </NavigationContainer>
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1 },
});
