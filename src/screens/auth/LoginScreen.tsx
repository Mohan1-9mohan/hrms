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
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { authenticate } from "../../store/slices/authSlice";
import { fetchAppData } from "../../store/fetchAppData";
import { AppDispatch } from "../../store";
import { AUTH_STORAGE_KEY } from "../../services/api";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

const LOGIN_URL = "https://hrms-backend-biit.onrender.com/api/entities/signin";

const DEFAULT_CREDENTIALS = {
  admin: { email: "admin@company.com", password: "admin123" },
  hr: { email: "hr@hansvl.com", password: "hr123" },
};

const ROLE_COLORS = {
  admin: {
    primary: "#910412",
    gradient: ["#910412", "#c41e3a", "#6b0a0e"] as const,
    glow: "rgba(145, 4, 18, 0.55)",
    orb: "rgba(145, 4, 18, 0.45)",
  },
  hr: {
    primary: "#0343a8",
    gradient: ["#0343a8", "#1565c0", "#022a6b"] as const,
    glow: "rgba(3, 67, 168, 0.55)",
    orb: "rgba(3, 67, 168, 0.45)",
  },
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

  const roleColor = ROLE_COLORS[role];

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
      await fetchAppData(dispatch, trimmedEmail);
    } catch {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#050508", "#0a0a12", "#0d0d18", "#080810"]}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View
        style={[
          styles.orb,
          styles.orbTop,
          { backgroundColor: ROLE_COLORS.admin.orb, shadowColor: ROLE_COLORS.admin.primary },
        ]}
      />
      <View
        style={[
          styles.orb,
          styles.orbBottom,
          { backgroundColor: ROLE_COLORS.hr.orb, shadowColor: ROLE_COLORS.hr.primary },
        ]}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.appName}>Whizzon HRMS</Text>
            <Text style={styles.appSubtitle}>Smart Workforce Management</Text>
          </View>

          <View style={styles.glassCard}>
            <Text style={styles.cardTitle}>Sign in to continue</Text>

            <View style={styles.roleSelector}>
              <TouchableOpacity
                style={[
                  styles.roleBtn,
                  role === "admin" && [
                    styles.roleBtnSelected,
                    {
                      borderColor: ROLE_COLORS.admin.primary,
                      shadowColor: ROLE_COLORS.admin.primary,
                    },
                  ],
                ]}
                onPress={() => handleRoleSelect("admin")}
                disabled={loading}
                activeOpacity={0.85}
              >
                {role === "admin" && (
                  <View
                    style={[
                      styles.roleGlow,
                      { backgroundColor: ROLE_COLORS.admin.glow },
                    ]}
                  />
                )}
                <Text
                  style={[
                    styles.roleBtnText,
                    role === "admin" && { color: "#FFFFFF" },
                  ]}
                >
                  Admin
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleBtn,
                  role === "hr" && [
                    styles.roleBtnSelected,
                    {
                      borderColor: ROLE_COLORS.hr.primary,
                      shadowColor: ROLE_COLORS.hr.primary,
                    },
                  ],
                ]}
                onPress={() => handleRoleSelect("hr")}
                disabled={loading}
                activeOpacity={0.85}
              >
                {role === "hr" && (
                  <View
                    style={[styles.roleGlow, { backgroundColor: ROLE_COLORS.hr.glow }]}
                  />
                )}
                <Text
                  style={[styles.roleBtnText, role === "hr" && { color: "#FFFFFF" }]}
                >
                  HR Manager
                </Text>
              </TouchableOpacity>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <View style={styles.inputContainer}>
              <Ionicons
                name="person-outline"
                size={20}
                color={roleColor.primary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="rgba(255,255,255,0.35)"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={roleColor.primary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="rgba(255,255,255,0.35)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="rgba(255,255,255,0.55)"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.9}
              style={[
                styles.loginBtnOuter,
                {
                  shadowColor: roleColor.primary,
                  opacity: loading ? 0.85 : 1,
                },
              ]}
            >
              <LinearGradient
                colors={[...roleColor.gradient]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.loginBtnGradient}
              >
                <View style={styles.loginBtnGlass} />
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.loginBtnText}>LOGIN</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity disabled={loading} activeOpacity={0.7}>
              <Text style={[styles.forgotText, { color: roleColor.primary }]}>
                Forgot Password?
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#050508",
  },
  flex: {
    flex: 1,
  },
  orb: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.85,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 80,
      },
      android: {},
    }),
  },
  orbTop: {
    width: 280,
    height: 280,
    top: -80,
    right: -60,
  },
  orbBottom: {
    width: 320,
    height: 320,
    bottom: -100,
    left: -80,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 28,
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 15,
    color: "#9E9E9E",
    marginTop: 8,
    letterSpacing: 0.3,
  },
  glassCard: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 24,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  cardTitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.45)",
    textAlign: "center",
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  roleSelector: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    overflow: "hidden",
  },
  roleBtnSelected: {
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.85,
        shadowRadius: 14,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  roleGlow: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
  },
  roleBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "rgba(255,255,255,0.5)",
    zIndex: 1,
  },
  error: {
    color: "#ff6b6b",
    marginBottom: 14,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
    minHeight: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: "#FFFFFF",
  },
  loginBtnOuter: {
    marginTop: 8,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.65,
        shadowRadius: 16,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  loginBtnGradient: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  loginBtnGlass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  loginBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 1.2,
    zIndex: 1,
  },
  forgotText: {
    textAlign: "center",
    marginTop: 18,
    fontSize: 14,
    fontWeight: "600",
  },
});

export default LoginScreen;


