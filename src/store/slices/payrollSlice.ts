import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { Payslip } from "../../types";

interface PayrollState {
  list: Payslip[];
  loading: boolean;
  error: string | null;
}

const initialState: PayrollState = {
  list: [],
  loading: false,
  error: null,
};

export const fetchPayslips = createAsyncThunk(
  "payroll/fetchPayslips",
  async (email: string, { rejectWithValue }) => {
    try {
      const list = await api.getPayslips(email);
      return list;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load payslips";
      return rejectWithValue(message);
    }
  }
);

export const createPayslip = createAsyncThunk(
  "payroll/createPayslip",
  async (payslipData: Record<string, unknown>, { rejectWithValue }) => {
    try {
      const result = await api.createPayslip("", payslipData);
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create payslip";
      return rejectWithValue(message);
    }
  }
);


export const createPayslipThunk = createAsyncThunk(
  "payroll/createPayslip",
  async (
    {
      email,
      data,
    }: {
      email: string;
      data: Record<string, unknown>;
    },
    { rejectWithValue, dispatch }
  ) => {
    try {
      await api.createPayslip(email, data);
      await dispatch(fetchPayslips(email));
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate payslip";
      return rejectWithValue(message);
    }
  }
);
const payrollSlice = createSlice({
  name: "payroll",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPayslips.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPayslips.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchPayslips.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load payslips";
      })
      .addCase(createPayslip.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPayslip.fulfilled, (state, action) => {
        state.loading = false;
        state.list.push(action.payload);
      })
      .addCase(createPayslip.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to create payslip";
      });
  },
});

export default payrollSlice.reducer;
