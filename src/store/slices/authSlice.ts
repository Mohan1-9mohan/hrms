import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as api from "../../services/api";
import { AUTH_STORAGE_KEY } from "../../services/api";

export interface User {
  name: string;
  email: string;
  avatar: string;
  portalLabel: string;
}

interface AuthState {
  isAuthenticated: boolean;
  role: "admin" | "hr" | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  restoring: boolean;
}

const buildUser = (email: string, role: "admin" | "hr"): User => ({
  name: role === "admin" ? "Admin User" : "HR User",
  email,
  avatar: role === "admin" ? "AU" : "HU",
  portalLabel: role === "admin" ? "ADMIN PORTAL" : "HR PORTAL",
});

const inferRole = (email: string, selectedRole?: "admin" | "hr"): "admin" | "hr" => {
  const lower = email.toLowerCase();
  if (lower.includes("admin")) return "admin";
  if (lower.includes("hr")) return "hr";
  return selectedRole || "hr";
};

const initialState: AuthState = {
  isAuthenticated: false,
  role: null,
  user: null,
  loading: false,
  error: null,
  restoring: true,
};

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (
    { email, password, role }: { email: string; password: string; role: "admin" | "hr" },
    { rejectWithValue }
  ) => {
    try {
      await api.login(email, password);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, email);
      const resolvedRole = inferRole(email, role);
      return {
        role: resolvedRole,
        user: buildUser(email, resolvedRole),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed";
      return rejectWithValue(message);
    }
  }
);

export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const email = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (!email) {
        return null;
      }
      const role = inferRole(email);
      return {
        role,
        user: buildUser(email, role),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Session restore failed";
      return rejectWithValue(message);
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authenticate: (
      state,
      action: PayloadAction<{ email: string; role: "admin" | "hr" }>
    ) => {
      state.isAuthenticated = true;
      state.role = action.payload.role;
      state.user = buildUser(action.payload.email, action.payload.role);
      state.loading = false;
      state.error = null;
      state.restoring = false;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    setRole: (state, action: PayloadAction<"admin" | "hr">) => {
      state.role = action.payload;
      if (state.user) {
        state.user = buildUser(state.user.email, action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.role = action.payload.role;
        state.user = action.payload.user;
        state.restoring = false;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Login failed";
        state.restoring = false;
      })
      .addCase(restoreSession.pending, (state) => {
        state.restoring = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.restoring = false;
        if (action.payload) {
          state.isAuthenticated = true;
          state.role = action.payload.role;
          state.user = action.payload.user;
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.restoring = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.role = null;
        state.user = null;
        state.loading = false;
        state.error = null;
      });
  },
});

export const { authenticate, clearAuthError, setRole } = authSlice.actions;
export default authSlice.reducer;
