import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { Employee } from "../../types";

export const fetchProfiles = createAsyncThunk(
  "profile/fetchProfiles",
  async (email: string) => {
    try {
      const profiles = await api.getEmployeeProfiles(email);
      return profiles;
    } catch (error) {
      console.error("Error fetching profiles:", error);
      throw error;
    }
  }
);

interface ProfileState {
  profiles: Employee[];
  currentProfile: Employee | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProfileState = {
  profiles: [],
  currentProfile: null,
  loading: false,
  error: null,
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setCurrentProfile: (state, action) => {
      state.currentProfile = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfiles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProfiles.fulfilled, (state, action) => {
        state.loading = false;
        state.profiles = action.payload;
        // Set first profile as current if available
        if (action.payload.length > 0) {
          state.currentProfile = action.payload[0];
        }
      })
      .addCase(fetchProfiles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch profiles";
      });
  },
});

export const { setCurrentProfile, clearError } = profileSlice.actions;
export default profileSlice.reducer;