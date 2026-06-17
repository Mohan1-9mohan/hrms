import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "./slices/profileSlice";
import authReducer from "./slices/authSlice";
import employeeReducer from "./slices/employeeSlice";
import attendanceReducer from "./slices/attendanceSlice";
import leaveReducer from "./slices/leaveSlice";
import timesheetReducer from "./slices/timesheetSlice";
import projectReducer from "./slices/projectSlice";
import shiftReducer from "./slices/shiftSlice";
import announcementReducer from "./slices/announcementSlice";
import holidayReducer from "./slices/holidaySlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeeReducer,
    profile: profileReducer,  // ← ADD THIS LINE
    attendance: attendanceReducer,
    leave: leaveReducer,
    timesheet: timesheetReducer,
    project: projectReducer,
    shift: shiftReducer,
    announcement: announcementReducer,
    holiday: holidayReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
