import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { authenticate } from "../../store/slices/authSlice";
import { fetchAppData } from "../../store/fetchAppData";
import { AppDispatch } from "../../store";
import { AUTH_STORAGE_KEY } from "../../services/api";
import { ADMIN_THEME } from "../../constants/adminTheme";
import { HR_THEME } from "../../constants/hrTheme";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

const LOGIN_URL = "https://hrms-backend-biit.onrender.com/api/auth/signin";

const DEFAULT_CREDENTIALS = {
  admin: { email: "admin@company.com", password: "admin123" },
  hr: { email: "hr@hansvl.com", password: "hr123" },
};

const resolveRoleFromEmail = (email: string): "admin" | "hr" | null => {
  const lower = email.toLowerCase();
  if (lower.includes("admin")) return "admin";
  if (lower.includes("hr")) return "hr";
  return null;
};

const LoginScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [role, setRole] = useState<"admin" | "hr">("admin");
  const [email, setEmail] = useState(DEFAULT_CREDENTIALS.admin.email);
  const [password, setPassword] = useState(DEFAULT_CREDENTIALS.admin.password);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const theme = role === "admin" ? ADMIN_THEME : HR_THEME;

  const handleRoleSelect = (selectedRole: "admin" | "hr") => {
    setRole(selectedRole);
    setEmail(DEFAULT_CREDENTIALS[selectedRole].email);
    setPassword(DEFAULT_CREDENTIALS[selectedRole].password);
    setError("");
  };

  const handleLogin = async () => {
    setError("");
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Invalid email or password");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          sync_hr_access_token: trimmedEmail,
        },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (!response.ok) {
        setError("Invalid email or password");
        return;
      }

      const resolvedRole = resolveRoleFromEmail(trimmedEmail);
      if (!resolvedRole) {
        setError("Invalid email or password");
        return;
      }

      await AsyncStorage.setItem(AUTH_STORAGE_KEY, trimmedEmail);

      dispatch(authenticate({ email: trimmedEmail, role: resolvedRole }));
      await dispatch(fetchAppData(trimmedEmail));
    } catch {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.logoContainer}>
          <View style={[styles.logo, { backgroundColor: theme.primary }]}>
            <Text style={styles.logoText}>HR</Text>
          </View>
          <Text style={styles.appName}>Whizzon HRMS</Text>
          <Text style={styles.appSubtitle}>Human Resource Management System</Text>
        </View>

        <View style={styles.roleSelector}>
          <TouchableOpacity
            style={[
              styles.roleBtn,
              role === "admin" && {
                backgroundColor: ADMIN_THEME.primary,
                borderColor: ADMIN_THEME.primary,
              },
            ]}
            onPress={() => handleRoleSelect("admin")}
            disabled={loading}
          >
            <Text style={[styles.roleBtnText, role === "admin" && styles.roleBtnTextActive]}>
              Admin
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.roleBtn,
              role === "hr" && {
                backgroundColor: HR_THEME.primary,
                borderColor: HR_THEME.primary,
              },
            ]}
            onPress={() => handleRoleSelect("hr")}
            disabled={loading}
          >
            <Text style={[styles.roleBtnText, role === "hr" && styles.roleBtnTextActive]}>
              HR Manager
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Text style={[styles.portalLabel, { color: theme.primary }]}>{theme.portalLabel}</Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#757575" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#757575" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} disabled={loading}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#757575"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.loginBtn, { backgroundColor: theme.primary }, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.loginBtnText}>Login</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logoContainer: { alignItems: "center", marginBottom: 32 },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  logoText: { color: "#FFFFFF", fontSize: 28, fontWeight: "bold" },
  appName: { fontSize: 24, fontWeight: "bold", color: "#212121" },
  appSubtitle: { fontSize: 14, color: "#757575", marginTop: 4 },
  roleSelector: { flexDirection: "row", marginBottom: 24, gap: 12 },
  roleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#E0E0E0",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  roleBtnText: { fontSize: 16, fontWeight: "600", color: "#757575" },
  roleBtnTextActive: { color: "#FFFFFF" },
  form: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 24, elevation: 2 },
  portalLabel: { fontSize: 18, fontWeight: "bold", marginBottom: 16, textAlign: "center" },
  error: { color: "#E53935", marginBottom: 12, textAlign: "center" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: "#FAFAFA",
  },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, paddingVertical: 12, fontSize: 16, color: "#212121" },
  loginBtn: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    minHeight: 48,
  },
  loginBtnDisabled: { opacity: 0.85 },
  loginBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
});

export default LoginScreen;
