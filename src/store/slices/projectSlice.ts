import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { mockProjects } from "../../data/mockData";
import { Project } from "../../types";

interface ProjectState {
  list: Project[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

const initialState: ProjectState = {
  list: mockProjects,
  loading: false,
  error: null,
  usingFallback: true,
};

export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (email: string, { rejectWithValue }) => {
    try {
      const data = await api.getProjects(email);
      if (data.length === 0) return { list: mockProjects, usingFallback: true };
      return { list: data, usingFallback: false };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : "Failed to load projects");
    }
  }
);

export const createProjectThunk = createAsyncThunk(
  "projects/createProject",
  async ({ email, data }: { email: string; data: Record<string, unknown> }, { rejectWithValue, dispatch }) => {
    try {
      await api.createProject(email, data);
      await dispatch(fetchProjects(email));
      return true;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : "Failed to create project");
    }
  }
);

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.list;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load projects";
        state.list = mockProjects;
        state.usingFallback = true;
      });
  },
});

export default projectSlice.reducer;
