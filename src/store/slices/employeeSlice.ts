import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import * as api from "../../services/api";
import { mockEmployees } from "../../data/mockData";
import { Employee } from "../../types";

interface EmployeeState {
  list: Employee[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

const initialState: EmployeeState = {
  list: mockEmployees,
  loading: false,
  error: null,
  usingFallback: true,
};

const mergeEmployees = (employees: Employee[], profiles: Employee[]): Employee[] => {
  const map = new Map<string, Employee>();
  [...employees, ...profiles].forEach((emp) => {
    const key = emp.email || emp.id;
    if (!map.has(key)) {
      map.set(key, emp);
    } else {
      map.set(key, { ...map.get(key)!, ...emp });
    }
  });
  return Array.from(map.values());
};

export const fetchEmployees = createAsyncThunk(
  "employees/fetchEmployees",
  async (email: string, { rejectWithValue }) => {
    try {
      const [employees, profiles] = await Promise.all([
        api.getEmployees(email),
        api.getEmployeeProfiles(email),
      ]);
      const merged = mergeEmployees(employees, profiles);
      if (merged.length === 0) {
        return { list: mockEmployees, usingFallback: true };
      }
      return { list: merged, usingFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load employees";
      return rejectWithValue(message);
    }
  }
);

const employeeSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {
    addEmployee: (state, action: PayloadAction<Employee>) => {
      state.list.unshift(action.payload);
      state.usingFallback = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.list;
        state.usingFallback = action.payload.usingFallback;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load employees";
        state.list = mockEmployees;
        state.usingFallback = true;
      });
  },
});

export const { addEmployee } = employeeSlice.actions;
export default employeeSlice.reducer;
