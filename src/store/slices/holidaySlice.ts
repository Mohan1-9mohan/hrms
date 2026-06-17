import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { mockHolidays } from "../../data/mockData";
import { Holiday } from "../../types";

interface HolidayState {
  list: Holiday[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

const initialState: HolidayState = {
  list: mockHolidays,
  loading: false,
  error: null,
  usingFallback: true,
};

export const fetchHolidays = createAsyncThunk(
  "holidays/fetchHolidays",
  async (email: string, { rejectWithValue }) => {
    try {
      const data = await api.getHolidays(email);
      if (data.length === 0) {
        return { list: mockHolidays, usingFallback: true };
      }
      return { list: data, usingFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load holidays";
      return rejectWithValue(message);
    }
  }
);

const holidaySlice = createSlice({
  name: "holidays",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHolidays.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHolidays.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.list;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchHolidays.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load holidays";
        state.list = mockHolidays;
        state.usingFallback = true;
      });
  },
});

export default holidaySlice.reducer;
