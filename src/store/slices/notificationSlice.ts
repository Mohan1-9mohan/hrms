import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { ApiNotification } from "../../services/api";

interface NotificationState {
  list: ApiNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}

const isUnread = (n: ApiNotification) => n.status !== "read";

const initialState: NotificationState = {
  list: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (email: string, { rejectWithValue }) => {
    try {
      const list = await api.getNotifications(email);
      const unreadCount = list.filter(isUnread).length;
      return { list, unreadCount };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load notifications";
      return rejectWithValue(message);
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",
  async ({ email, id }: { email: string; id: string }, { rejectWithValue }) => {
    try {
      await api.markNotificationRead(email, id);
      return { id };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to mark notification read";
      return rejectWithValue(message);
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllNotificationsRead",
  async (email: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { notifications: NotificationState };
      const unreadIds = state.notifications.list.filter(isUnread).map((n) => n.id);
      await Promise.all(unreadIds.map((id) => api.markNotificationRead(email, id)));
      return unreadIds;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to mark all notifications read";
      return rejectWithValue(message);
    }
  }
);

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.list;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load notifications";
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const item = state.list.find((n) => n.id === action.payload.id);
        if (item) {
          item.status = "read";
          state.unreadCount = state.list.filter(isUnread).length;
        }
      })
      .addCase(markAllNotificationsRead.fulfilled, (state, action) => {
        const ids = new Set(action.payload);
        state.list = state.list.map((n) => (ids.has(n.id) ? { ...n, status: "read" } : n));
        state.unreadCount = state.list.filter(isUnread).length;
      });
  },
});

export default notificationSlice.reducer;
