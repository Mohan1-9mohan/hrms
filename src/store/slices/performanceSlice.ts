import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { ApiPerformanceReview, ApiGoal, ApiFeedbackRequest } from "../../services/api";

interface PerformanceState {
  reviews: ApiPerformanceReview[];
  goals: ApiGoal[];
  feedbackRequests: ApiFeedbackRequest[];
  loading: boolean;
  error: string | null;
}

const initialState: PerformanceState = {
  reviews: [],
  goals: [],
  feedbackRequests: [],
  loading: false,
  error: null,
};

export const fetchPerformanceData = createAsyncThunk(
  "performance/fetchData",
  async (email: string, { rejectWithValue }) => {
    try {
      const [reviews, goals, feedbackRequests] = await Promise.all([
        api.getPerformanceReviews(email),
        api.getGoals(email),
        api.getFeedbackRequests(email),
      ]);
      return { reviews, goals, feedbackRequests };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load performance data";
      return rejectWithValue(message);
    }
  }
);

export const createReviewThunk = createAsyncThunk(
  "performance/createReview",
  async ({ email, data }: { email: string; data: Record<string, unknown> }, { rejectWithValue, dispatch }) => {
    try {
      await api.createPerformanceReview(email, data);
      await dispatch(fetchPerformanceData(email));
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to start review";
      return rejectWithValue(message);
    }
  }
);

const performanceSlice = createSlice({
  name: "performance",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPerformanceData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPerformanceData.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload.reviews;
        state.goals = action.payload.goals;
        state.feedbackRequests = action.payload.feedbackRequests;
      })
      .addCase(fetchPerformanceData.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load performance data";
      });
  },
});

export default performanceSlice.reducer;
