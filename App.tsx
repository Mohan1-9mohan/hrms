import "react-native-gesture-handler";
import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState, AppDispatch } from "./src/store";
import { restoreSession } from "./src/store/slices/authSlice";
import HRNavigator from "./src/navigation/AppNavigator";
import AdminNavigator from "./src/navigation/AdminNavigator";
import AuthNavigator from "./src/navigation/AuthNavigator";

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

