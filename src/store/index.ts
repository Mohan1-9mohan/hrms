import { configureStore } from "@reduxjs/toolkit";
import notificationReducer from "./slices/notificationSlice";
import assetReducer from "./slices/assetSlice";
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
import payrollReducer from "./slices/payrollSlice";
import performanceReducer from "./slices/performanceSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeeReducer,
    profile: profileReducer,  // ? ADD THIS LINE
    attendance: attendanceReducer,
    leave: leaveReducer,
    timesheet: timesheetReducer,
    project: projectReducer,
    shift: shiftReducer,
    announcement: announcementReducer,
    holiday: holidayReducer,
    notifications: notificationReducer,
    payroll: payrollReducer,
    assets: assetReducer,
    performance: performanceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        warnAfter: 128,
      },
      immutableCheck: {
        warnAfter: 128,
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;




