import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store";
import { restoreSession } from "../store/slices/authSlice";
import { fetchAppData } from "../store/fetchAppData";
import AuthNavigator from "./AuthNavigator";
import AdminNavigator from "./AdminNavigator";
import HRNavigator from "./HRNavigator";

const AppNavigator = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, role, restoring } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(restoreSession()).then((action) => {
      if (restoreSession.fulfilled.match(action) && action.payload?.user?.email) {
        dispatch(fetchAppData(action.payload.user.email));
      }
    });
  }, [dispatch]);

  if (restoring) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : role === "admin" ? (
        <AdminNavigator />
      ) : (
        <HRNavigator />
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F5F5F5" },
  loadingText: { fontSize: 16, color: "#757575" },
});

export default AppNavigator;
