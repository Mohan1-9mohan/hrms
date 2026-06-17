import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { ApiShift } from "../../services/api";
import { mockShifts } from "../../data/mockData";
import { ShiftAssignment } from "../../types";

interface ShiftState {
  list: ShiftAssignment[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

const initialState: ShiftState = {
  list: mockShifts,
  loading: false,
  error: null,
  usingFallback: true,
};

const mapShift = (raw: ApiShift, index: number): ShiftAssignment => {
  const employeeName = raw.employee_name || raw.employee_email || "Unknown";
  const shiftType = (raw.shift_type || "Morning") as "Morning" | "Evening" | "Night";
  return {
    id: raw.id || `shift-${index}`,
    employeeName,
    shiftType,
    startTime: raw.start_time || "09:00",
    endTime: raw.end_time || "18:00",
    date: raw.date || "",
  };
};

export const fetchShifts = createAsyncThunk(
  "shifts/fetchShifts",
  async (email: string, { rejectWithValue }) => {
    try {
      const data = await api.getShifts(email);
      if (data.length === 0) {
        return { list: mockShifts, usingFallback: true };
      }
      const mapped = data.map((item, idx) => mapShift(item, idx));
      return { list: mapped, usingFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load shifts";
      return rejectWithValue(message);
    }
  }
);

const shiftSlice = createSlice({
  name: "shifts",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShifts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShifts.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.list;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchShifts.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load shifts";
        state.list = mockShifts;
        state.usingFallback = true;
      });
  },
});

export default shiftSlice.reducer;
