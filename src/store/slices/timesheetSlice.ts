import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { mockTimesheets } from "../../data/mockData";
import { Timesheet } from "../../types";

interface TimesheetState {
  list: Timesheet[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

const initialState: TimesheetState = {
  list: mockTimesheets,
  loading: false,
  error: null,
  usingFallback: true,
};

export const fetchTimesheets = createAsyncThunk(
  "timesheets/fetchTimesheets",
  async (email: string, { rejectWithValue }) => {
    try {
      const data = await api.getTimesheets(email);
      if (data.length === 0) {
        return { list: mockTimesheets, usingFallback: true };
      }
      return { list: data, usingFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load timesheets";
      return rejectWithValue(message);
    }
  }
);

const timesheetSlice = createSlice({
  name: "timesheet",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimesheets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTimesheets.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.list;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchTimesheets.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load timesheets";
        state.list = mockTimesheets;
        state.usingFallback = true;
      });
  },
});

export default timesheetSlice.reducer;


