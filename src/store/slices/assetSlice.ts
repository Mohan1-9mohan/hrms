import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { Asset, WarehouseItem, DepartmentAssessment } from "../../types";

interface AssetState {
  assets: Asset[];
  warehouseItems: WarehouseItem[];
  departmentAssessments: DepartmentAssessment[];
  loading: boolean;
  error: string | null;
}

const initialState: AssetState = {
  assets: [],
  warehouseItems: [],
  departmentAssessments: [],
  loading: false,
  error: null,
};

export const fetchAssets = createAsyncThunk(
  "assets/fetchAssets",
  async (email: string, { rejectWithValue }) => {
    try {
      const [assets, warehouseItems, departmentAssessments] = await Promise.all([
        api.getAssets(email),
        api.getWarehouseItems(email),
        api.getDepartmentAssessments(email),
      ]);
      return { assets, warehouseItems, departmentAssessments };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load assets";
      return rejectWithValue(message);
    }
  }
);

const assetSlice = createSlice({
  name: "assets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssets.fulfilled, (state, action) => {
        state.loading = false;
        state.assets = action.payload.assets;
        state.warehouseItems = action.payload.warehouseItems;
        state.departmentAssessments = action.payload.departmentAssessments;
      })
      .addCase(fetchAssets.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load assets";
      });
  },
});

export default assetSlice.reducer;