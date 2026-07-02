import { AppDispatch } from "./index";
import { fetchProfiles } from "./slices/profileSlice";
import { fetchAttendance } from "./slices/attendanceSlice";
import { fetchAttendanceAdjustments } from "./slices/attendanceSlice";
import { fetchEmployees } from "./slices/employeeSlice";
import { fetchLeaves } from "./slices/leaveSlice";
import { fetchTimesheets } from "./slices/timesheetSlice";
import { fetchShifts } from "./slices/shiftSlice";
import { fetchProjects } from "./slices/projectSlice";
import { fetchAnnouncements } from "./slices/announcementSlice";
import { fetchHolidays } from "./slices/holidaySlice";
import { fetchNotifications } from "./slices/notificationSlice";
import { fetchPayslips } from "./slices/payrollSlice";

export const fetchAppData = async (dispatch: AppDispatch, email: string) => {
  try {
    dispatch(fetchEmployees(email));
    dispatch(fetchAttendance(email));
    dispatch(fetchAttendanceAdjustments(email));
    dispatch(fetchLeaves(email));
    dispatch(fetchTimesheets(email));
    dispatch(fetchShifts(email));
    dispatch(fetchProjects(email));
    dispatch(fetchAnnouncements(email));
    dispatch(fetchHolidays(email));
    dispatch(fetchProfiles(email));
    dispatch(fetchNotifications(email));
    dispatch(fetchPayslips(email));
  } catch (error) {
    console.error("Error fetching app data:", error);
  }
};