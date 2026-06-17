import "react-native-gesture-handler";
import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store } from "../store";
import { RootState, AppDispatch } from "../store";
import { restoreSession } from "../store/slices/authSlice";
import HRNavigator from "../navigation/AppNavigator";
import AdminNavigator from "../navigation/AdminNavigator";
import AuthNavigator from "../navigation/AuthNavigator";

const RootNavigatorWrapper = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, role, restoring } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (restoring) {
    return <View style={styles.loading} />;
  }

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  return role === "admin" ? <AdminNavigator /> : <HRNavigator />;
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
