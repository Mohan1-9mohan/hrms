import { AppDispatch } from "./index";
import { fetchAttendance } from "./slices/attendanceSlice";
import { fetchEmployees } from "./slices/employeeSlice";
import { fetchLeaves } from "./slices/leaveSlice";

export const fetchAppData = (email: string) => async (dispatch: AppDispatch) => {
  await Promise.all([
    dispatch(fetchEmployees(email)),
    dispatch(fetchAttendance(email)),
    dispatch(fetchLeaves(email)),
  ]);
};
