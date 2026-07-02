import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { mockLeaveRequests } from "../../data/mockData";
import { LeaveRequest, LeaveStatus } from "../../types";

interface LeaveState {
  requests: LeaveRequest[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

const initialState: LeaveState = {
  requests: mockLeaveRequests,
  loading: false,
  error: null,
  usingFallback: true,
};

const dedupeLeaves = (items: LeaveRequest[]): LeaveRequest[] => {
  const map = new Map<string, LeaveRequest>();
  items.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
};

export const fetchLeaves = createAsyncThunk(
  "leave/fetchLeaves",
  async (email: string, { rejectWithValue }) => {
    try {
      const [requests, applications] = await Promise.all([
        api.getLeaveRequests(email),
        api.getLeaveApplications(email),
      ]);
      const merged = dedupeLeaves([...requests, ...applications]);
      if (merged.length === 0) {
        return { requests: mockLeaveRequests, usingFallback: true };
      }
      return { requests: merged, usingFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load leave requests";
      return rejectWithValue(message);
    }
  }
);

export const approveRejectLeave = createAsyncThunk(
  "leave/approveRejectLeave",
  async ({ email, id, status }: { email: string; id: string; status: LeaveStatus }, { rejectWithValue }) => {
    try {
      await api.updateLeaveStatusApi(email, id, status);
      return { id, status };
    } catch {
      // optimistic update even if API fails
      return { id, status };
    }
  }
);

const leaveSlice = createSlice({
  name: "leave",
  initialState,
  reducers: {
    updateLeaveStatus: (state, action: PayloadAction<{ id: string; status: LeaveStatus }>) => {
      const request = state.requests.find((r) => r.id === action.payload.id);
      if (request) request.status = action.payload.status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaves.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload.requests;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load leave requests";
        state.requests = mockLeaveRequests;
        state.usingFallback = true;
      })
      .addCase(approveRejectLeave.fulfilled, (state, action) => {
        const req = state.requests.find((r) => r.id === action.payload.id);
        if (req) req.status = action.payload.status;
      });
  },
});

export const { updateLeaveStatus } = leaveSlice.actions;
export default leaveSlice.reducer;
