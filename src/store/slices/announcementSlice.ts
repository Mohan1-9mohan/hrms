import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { mockAnnouncements } from "../../data/mockData";
import { Announcement } from "../../types";

interface AnnouncementState {
  list: Announcement[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

const initialState: AnnouncementState = {
  list: mockAnnouncements,
  loading: false,
  error: null,
  usingFallback: true,
};

export const fetchAnnouncements = createAsyncThunk(
  "announcements/fetchAnnouncements",
  async (email: string, { rejectWithValue }) => {
    try {
      const data = await api.getAnnouncements(email);
      if (data.length === 0) {
        return { list: mockAnnouncements, usingFallback: true };
      }
      return { list: data, usingFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load announcements";
      return rejectWithValue(message);
    }
  }
);


export const createAnnouncement = createAsyncThunk(
  "announcements/createAnnouncement",
  async (announcementData: Record<string, unknown>, { rejectWithValue }) => {
    try {
      const data = await api.createAnnouncement("", announcementData);
      return data;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create announcement";
      return rejectWithValue(message);
    }
  }
);

export const deleteAnnouncement = createAsyncThunk(
  "announcements/deleteAnnouncement",
  async (id: string, { rejectWithValue }) => {
    try {
      await api.deleteAnnouncement("", id);
      return id;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete announcement";
      return rejectWithValue(message);
    }
  }
);

const announcementSlice = createSlice({
  name: "announcements",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnnouncements.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAnnouncements.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.list;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchAnnouncements.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load announcements";
        state.list = mockAnnouncements;
        state.usingFallback = true;
      });
  },
});

export default announcementSlice.reducer;

