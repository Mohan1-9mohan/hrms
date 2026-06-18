import "react-native-gesture-handler";
import React, { useEffect, useRef } from "react";
import { View, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState, AppDispatch } from "./src/store";
import { restoreSession } from "./src/store/slices/authSlice";
import { fetchAppData } from "./src/store/fetchAppData";
import { fetchNotifications } from "./src/store/slices/notificationSlice";
import HRNavigator from "./src/navigation/HRNavigator";
import AdminNavigator from "./src/navigation/AdminNavigator";
import AuthNavigator from "./src/navigation/AuthNavigator";

const NOTIFICATION_POLL_MS = 20000;

const RootNavigatorWrapper = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, role, restoring, user } = useSelector(
    (state: RootState) => state.auth
  );
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  if (restoring) {
    return (
      <>
        <StatusBar style="light" backgroundColor="#0D0D0D" translucent={false} />
        <View style={styles.loading} />
      </>
    );
  }
  if (!isAuthenticated) {
    return (
      <>
        <StatusBar style="light" backgroundColor="#0D0D0D" translucent={false} />
        <AuthNavigator />
      </>
    );
  }
  return (
    <>
      <StatusBar style="light" backgroundColor="#0D0D0D" translucent={false} />
      {role === "admin" ? <AdminNavigator /> : <HRNavigator />}
    </>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NavigationContainer>
          <RootNavigatorWrapper />
        </NavigationContainer>
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: "#0D0D0D" },
});
