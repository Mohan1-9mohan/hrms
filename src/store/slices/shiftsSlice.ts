import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { ApiShift } from "../../services/api";

interface ShiftsState {
  list: ApiShift[];
  loading: boolean;
  error: string | null;
}

const initialState: ShiftsState = {
  list: [],
  loading: false,
  error: null,
};

export const fetchShifts = createAsyncThunk(
  "shifts/fetchShifts",
  async (email: string, { rejectWithValue }) => {
    try {
      return await api.getShifts(email);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : "Failed to load shifts");
    }
  }
);

export const addShift = createAsyncThunk(
  "shifts/addShift",
  async ({ email, data }: { email: string; data: Parameters<typeof api.createShift>[1] }, { rejectWithValue }) => {
    try {
      return await api.createShift(email, data);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : "Failed to create shift");
    }
  }
);

const shiftsSlice = createSlice({
  name: "shift",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShifts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchShifts.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchShifts.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load shifts";
      })
      .addCase(addShift.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      });
  },
});

export default shiftsSlice.reducer;
