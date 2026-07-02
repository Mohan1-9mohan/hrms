import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { mockAttendanceRecords } from "../../data/mockData";
import { AttendanceRecord, AttendanceStatus } from "../../types";

interface AttendanceState {
  records: AttendanceRecord[];
  selectedDate: string;
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
  adjustments: unknown[];
}

const initialState: AttendanceState = {
  records: mockAttendanceRecords,
  selectedDate: new Date().toISOString().split("T")[0],
  loading: false,
  error: null,
  usingFallback: true,
  adjustments: [],
};

export const fetchAttendance = createAsyncThunk(
  "attendance/fetchAttendance",
  async (email: string, { rejectWithValue }) => {
    try {
      const records = await api.getAttendance(email);
      if (records.length === 0) {
        return { records: mockAttendanceRecords, usingFallback: true };
      }
      return { records, usingFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load attendance";
      return rejectWithValue(message);
    }
  }
);

export const punchInAttendance = createAsyncThunk(
  "attendance/punchIn",
  async (
    { email, data }: { email: string; data: Record<string, unknown> },
    { rejectWithValue, dispatch }
  ) => {
    try {
      await api.punchIn(email, {
        status: "present",
        date: new Date().toISOString().split("T")[0],
        created_by: email,
        ...data,
      });
      await dispatch(fetchAttendance(email));
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Punch in failed";
      return rejectWithValue(message);
    }
  }
);

export const punchOutAttendance = createAsyncThunk(
  "attendance/punchOut",
  async (
    { email, id, data }: { email: string; id: string; data: Record<string, unknown> },
    { rejectWithValue, dispatch }
  ) => {
    try {
      await api.punchOut(email, id, data);
      await dispatch(fetchAttendance(email));
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Punch out failed";
      return rejectWithValue(message);
    }
  }
);

export const fetchAttendanceAdjustments = createAsyncThunk(
  "attendance/fetchAttendanceAdjustments",
  async (email: string, { rejectWithValue }) => {
    try {
      const adjustments = await api.getAttendanceAdjustments(email);
      return adjustments;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load attendance adjustments";
      return rejectWithValue(message);
    }
  }
);
const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    setSelectedDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
    updateAttendanceStatus: (
      state,
      action: PayloadAction<{ id: string; status: AttendanceStatus }>
    ) => {
      const record = state.records.find((r) => r.id === action.payload.id);
      if (record) {
        record.status = action.payload.status;
        if (action.payload.status === "absent") {
          record.checkIn = "";
          record.checkOut = "";
        } else if (action.payload.status === "late") {
          record.checkIn = "10:15";
          record.checkOut = "18:00";
        } else {
          record.checkIn = "09:00";
          record.checkOut = "18:00";
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.records;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load attendance";
        state.records = mockAttendanceRecords;
        state.usingFallback = true;
      })
      .addCase(fetchAttendanceAdjustments.fulfilled, (state, action) => {
        state.adjustments = action.payload;
      })
      .addCase(fetchAttendanceAdjustments.rejected, (state, action) => {
        console.warn("Attendance adjustments fetch failed:", action.payload);
      });
  },
});

export const { setSelectedDate, updateAttendanceStatus } = attendanceSlice.actions;
export default attendanceSlice.reducer;
