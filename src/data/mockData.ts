/**
 * Fallback mock data — used only when API requests fail or return empty results.
 * Live data is loaded via Redux thunks in src/store/slices/* and src/services/api.ts.
 */
import {
  ActivityItem,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  Course,
  Employee,
  Holiday,
  HRDocument,
  LeaveRequest,
  PerformanceReview,
  Project,
  ShiftAssignment,
  Timesheet,
} from "../types";

export const mockActivityFeed: ActivityItem[] = [
  { id: "1", message: "HR User logged 9h for HRMS Mobile App", time: "2 hours ago", status: "draft" },
  { id: "2", message: "Rahul Verma submitted timesheet for week 21", time: "5 hours ago", status: "draft" },
  { id: "3", message: "John Doe punched in at 09:02 AM", time: "Today", status: "approved" },
  { id: "4", message: "Karthik applied for casual leave", time: "Yesterday", status: "approved" },
  { id: "5", message: "Priya Sharma approved leave request #LR-102", time: "Yesterday", status: "approved" },
  { id: "6", message: "Robert Johnson logged 8h for Employee Portal", time: "2 days ago", status: "draft" },
  { id: "7", message: "Anitha Kumar marked absent for May 24", time: "3 days ago", status: "approved" },
  { id: "8", message: "Suresh Babu updated payroll automation task", time: "4 days ago", status: "draft" },
  { id: "9", message: "New announcement: Company Picnic 2026", time: "5 days ago", status: "approved" },
  { id: "10", message: "Deepa Nair completed UI design module", time: "1 week ago", status: "approved" },
];

export const mockEmployees: Employee[] = [
  { id: "EMP001", name: "Karthik Krishnaswamy", role: "Lead Backend Architect", department: "Engineering", status: "Active", avatar: "KK", email: "karthik@whizzon.com", phone: "+91 98765 43210", joinDate: "2022-03-15" },
  { id: "EMP002", name: "Priya Sharma", role: "HR Manager", department: "HR", status: "Active", avatar: "PS", email: "priya@whizzon.com", phone: "+91 98765 43211", joinDate: "2021-06-01" },
  { id: "EMP003", name: "Rahul Verma", role: "Frontend Developer", department: "Engineering", status: "Active", avatar: "RV", email: "rahul@whizzon.com", phone: "+91 98765 43212", joinDate: "2023-01-10" },
  { id: "EMP004", name: "Anitha Kumar", role: "Sales Executive", department: "Sales", status: "Active", avatar: "AK", email: "anitha@whizzon.com", phone: "+91 98765 43213", joinDate: "2022-11-20" },
  { id: "EMP005", name: "Suresh Babu", role: "Finance Analyst", department: "Finance", status: "Active", avatar: "SB", email: "suresh@whizzon.com", phone: "+91 98765 43214", joinDate: "2020-09-05" },
  { id: "EMP006", name: "Deepa Nair", role: "UI Designer", department: "Engineering", status: "Active", avatar: "DN", email: "deepa@whizzon.com", phone: "+91 98765 43215", joinDate: "2023-04-18" },
  { id: "EMP007", name: "Vijay Mohan", role: "DevOps Engineer", department: "Engineering", status: "Active", avatar: "VM", email: "vijay@whizzon.com", phone: "+91 98765 43216", joinDate: "2021-12-01" },
  { id: "EMP008", name: "Lakshmi Priya", role: "Recruiter", department: "HR", status: "Active", avatar: "LP", email: "lakshmi@whizzon.com", phone: "+91 98765 43217", joinDate: "2022-07-22" },
  { id: "EMP009", name: "Arun Prakash", role: "Sales Manager", department: "Sales", status: "Active", avatar: "AP", email: "arun@whizzon.com", phone: "+91 98765 43218", joinDate: "2019-05-14" },
  { id: "EMP010", name: "Meena Sundaram", role: "Accountant", department: "Finance", status: "Active", avatar: "MS", email: "meena@whizzon.com", phone: "+91 98765 43219", joinDate: "2021-02-28" },
  { id: "EMP011", name: "Robert Johnson", role: "Frontend Specialist", department: "Engineering", status: "Active", avatar: "RJ", email: "robert@whizzon.com", phone: "+91 98765 43220", joinDate: "2023-08-01" },
  { id: "EMP012", name: "John Doe", role: "Backend Developer", department: "Engineering", status: "Active", avatar: "JD", email: "john@whizzon.com", phone: "+91 98765 43221", joinDate: "2022-05-10" },
  { id: "EMP013", name: "Sarah Wilson", role: "HR Executive", department: "HR", status: "On Leave", avatar: "SW", email: "sarah@whizzon.com", phone: "+91 98765 43222", joinDate: "2020-11-30" },
];

export const mockLeaveRequests: LeaveRequest[] = [
  { id: "LR001", employeeId: "EMP012", employeeName: "John Doe", role: "Backend Developer", leaveType: "Annual", fromDate: "2026-06-15", toDate: "2026-06-18", days: 4, reason: "Personal appointments and home renovation.", status: "pending" },
  { id: "LR002", employeeId: "EMP011", employeeName: "Robert Johnson", role: "Frontend Specialist", leaveType: "Annual", fromDate: "2026-06-01", toDate: "2026-06-05", days: 5, reason: "Family vacation.", status: "pending" },
  { id: "LR003", employeeId: "EMP004", employeeName: "Anitha Kumar", role: "Sales Executive", leaveType: "Sick", fromDate: "2026-05-28", toDate: "2026-05-29", days: 2, reason: "Medical rest.", status: "pending" },
  { id: "LR004", employeeId: "EMP007", employeeName: "Vijay Mohan", role: "DevOps Engineer", leaveType: "Casual", fromDate: "2026-05-30", toDate: "2026-05-30", days: 1, reason: "Personal work.", status: "pending" },
  { id: "LR005", employeeId: "EMP010", employeeName: "Meena Sundaram", role: "Accountant", leaveType: "Annual", fromDate: "2026-06-10", toDate: "2026-06-12", days: 3, reason: "Family function.", status: "pending" },
  { id: "LR006", employeeId: "EMP002", employeeName: "Priya Sharma", role: "HR Manager", leaveType: "Sick", fromDate: "2026-05-10", toDate: "2026-05-11", days: 2, reason: "Medical appointment.", status: "approved" },
  { id: "LR007", employeeId: "EMP003", employeeName: "Rahul Verma", role: "Frontend Developer", leaveType: "Casual", fromDate: "2026-05-20", toDate: "2026-05-20", days: 1, reason: "Personal work.", status: "approved" },
  { id: "LR008", employeeId: "EMP009", employeeName: "Arun Prakash", role: "Sales Manager", leaveType: "Annual", fromDate: "2026-04-15", toDate: "2026-04-17", days: 3, reason: "Travel plans cancelled.", status: "rejected" },
];

const buildAttendanceForDate = (date: string, dayOffset: number): AttendanceRecord[] => {
  const statuses: AttendanceStatus[] = ["present", "present", "present", "late", "absent"];
  return mockEmployees.map((emp, index) => {
    const status = statuses[(index + dayOffset) % statuses.length];
    return {
      id: `${date}-${emp.id}`,
      employeeId: emp.id,
      employeeName: emp.name,
      date,
      status,
      checkIn: status === "absent" ? "" : status === "late" ? "10:15" : "09:00",
      checkOut: status === "absent" ? "" : "18:00",
    };
  });
};

export const mockAttendanceRecords: AttendanceRecord[] = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 4, 25 - i);
  const date = d.toISOString().split("T")[0];
  return buildAttendanceForDate(date, i);
}).flat();

export const mockProjects: Project[] = [
  { id: "PRJ001", name: "HRMS Mobile App", team: ["John Doe", "Rahul Verma", "Robert Johnson"], status: "Active", progress: 65, deadline: "2026-08-31" },
  { id: "PRJ002", name: "Payroll Automation", team: ["Suresh Babu", "Meena Sundaram"], status: "Active", progress: 40, deadline: "2026-07-15" },
  { id: "PRJ003", name: "Employee Portal", team: ["Priya Sharma", "Lakshmi Priya"], status: "Active", progress: 80, deadline: "2026-06-30" },
];

export const mockAnnouncements: Announcement[] = [
  { id: "ANN001", title: "Company Picnic 2026", description: "Annual company picnic scheduled for June 15th at Cubbon Park.", category: "Event", date: "2026-05-20" },
  { id: "ANN002", title: "New Leave Policy", description: "Updated leave policy effective from June 1st 2026.", category: "Policy", date: "2026-05-18" },
  { id: "ANN003", title: "Q2 Performance Reviews", description: "Q2 performance reviews will begin from June 10th.", category: "HR", date: "2026-05-15" },
  { id: "ANN004", title: "Office Renovation", description: "3rd floor will be under renovation from May 28th to June 5th.", category: "Facilities", date: "2026-05-14" },
  { id: "ANN005", title: "New Health Insurance", description: "Enhanced health insurance coverage starting July 1st.", category: "Benefits", date: "2026-05-10" },
  { id: "ANN006", title: "Security Training Mandatory", description: "All employees must complete security training by June 20.", category: "Training", date: "2026-05-08" },
  { id: "ANN007", title: "Remote Work Guidelines", description: "Updated hybrid work policy for Engineering teams.", category: "Policy", date: "2026-05-05" },
  { id: "ANN008", title: "Town Hall Meeting", description: "CEO town hall on June 1st at 4 PM in main auditorium.", category: "Event", date: "2026-05-03" },
  { id: "ANN009", title: "Festival Bonus Payout", description: "Festival bonus will be credited on May 31st.", category: "Finance", date: "2026-05-01" },
  { id: "ANN010", title: "Welcome New Joiners", description: "Please welcome 5 new engineers joining this month.", category: "HR", date: "2026-04-28" },
];

export const mockHolidays: Holiday[] = [
  { id: "HOL001", name: "Republic Day", date: "2026-01-26", day: "Monday" },
  { id: "HOL002", name: "Independence Day", date: "2026-08-15", day: "Saturday" },
  { id: "HOL003", name: "Gandhi Jayanti", date: "2026-10-02", day: "Friday" },
  { id: "HOL004", name: "Diwali", date: "2026-10-20", day: "Tuesday" },
  { id: "HOL005", name: "Christmas", date: "2026-12-25", day: "Friday" },
];

export const mockTimesheets: Timesheet[] = [
  { id: "TS001", employeeName: "John Doe", project: "HRMS Mobile App", hours: 9, date: "2026-05-24", week: "Week 21", status: "draft" },
  { id: "TS002", employeeName: "Rahul Verma", project: "HRMS Mobile App", hours: 8, date: "2026-05-24", week: "Week 21", status: "submitted" },
  { id: "TS003", employeeName: "Priya Sharma", project: "Employee Portal", hours: 7, date: "2026-05-24", week: "Week 21", status: "approved" },
  { id: "TS004", employeeName: "Robert Johnson", project: "HRMS Mobile App", hours: 8, date: "2026-05-23", week: "Week 21", status: "draft" },
  { id: "TS005", employeeName: "Suresh Babu", project: "Payroll Automation", hours: 8, date: "2026-05-23", week: "Week 21", status: "submitted" },
  { id: "TS006", employeeName: "Deepa Nair", project: "Employee Portal", hours: 7, date: "2026-05-22", week: "Week 20", status: "approved" },
  { id: "TS007", employeeName: "Vijay Mohan", project: "HRMS Mobile App", hours: 9, date: "2026-05-22", week: "Week 20", status: "approved" },
  { id: "TS008", employeeName: "Anitha Kumar", project: "Sales CRM", hours: 8, date: "2026-05-21", week: "Week 20", status: "submitted" },
];

export const mockShifts: ShiftAssignment[] = [
  { id: "SH001", employeeName: "John Doe", shiftType: "Morning", startTime: "09:00", endTime: "18:00", date: "2026-05-25" },
  { id: "SH002", employeeName: "Rahul Verma", shiftType: "Morning", startTime: "09:00", endTime: "18:00", date: "2026-05-25" },
  { id: "SH003", employeeName: "Priya Sharma", shiftType: "Morning", startTime: "09:00", endTime: "18:00", date: "2026-05-25" },
  { id: "SH004", employeeName: "Robert Johnson", shiftType: "Evening", startTime: "13:00", endTime: "22:00", date: "2026-05-25" },
  { id: "SH005", employeeName: "Anitha Kumar", shiftType: "Evening", startTime: "13:00", endTime: "22:00", date: "2026-05-25" },
  { id: "SH006", employeeName: "Vijay Mohan", shiftType: "Night", startTime: "22:00", endTime: "06:00", date: "2026-05-25" },
  { id: "SH007", employeeName: "Deepa Nair", shiftType: "Night", startTime: "22:00", endTime: "06:00", date: "2026-05-25" },
];

export const mockPerformanceReviews: PerformanceReview[] = [
  { id: "PER001", employeeName: "John Doe", role: "Backend Developer", rating: 4.5, comment: "Excellent delivery on HRMS backend modules." },
  { id: "PER002", employeeName: "Rahul Verma", role: "Frontend Developer", rating: 4.0, comment: "Strong UI skills, needs more test coverage." },
  { id: "PER003", employeeName: "Priya Sharma", role: "HR Manager", rating: 5.0, comment: "Outstanding leadership and employee engagement." },
  { id: "PER004", employeeName: "Anitha Kumar", role: "Sales Executive", rating: 3.5, comment: "Good client rapport, improve pipeline forecasting." },
  { id: "PER005", employeeName: "Suresh Babu", role: "Finance Analyst", rating: 4.2, comment: "Accurate reporting and timely reconciliations." },
];

export const mockCourses: Course[] = [
  { id: "CRS001", title: "Workplace Safety Basics", category: "Compliance", progress: 100, duration: "2h" },
  { id: "CRS002", title: "React Native Advanced", category: "Engineering", progress: 65, duration: "8h" },
  { id: "CRS003", title: "Leadership Fundamentals", category: "Management", progress: 40, duration: "6h" },
  { id: "CRS004", title: "Data Privacy & GDPR", category: "Compliance", progress: 80, duration: "3h" },
  { id: "CRS005", title: "Effective Communication", category: "Soft Skills", progress: 20, duration: "4h" },
];

export const mockHRDocuments: HRDocument[] = [
  { id: "DOC001", title: "Employee Handbook 2026", category: "Policies", updatedAt: "2026-05-01" },
  { id: "DOC002", title: "Leave Policy Document", category: "Policies", updatedAt: "2026-05-18" },
  { id: "DOC003", title: "Offer Letter Template", category: "Templates", updatedAt: "2026-04-10" },
  { id: "DOC004", title: "Experience Certificate Template", category: "Templates", updatedAt: "2026-03-22" },
  { id: "DOC005", title: "Leave Application Form", category: "Forms", updatedAt: "2026-02-15" },
  { id: "DOC006", title: "Expense Reimbursement Form", category: "Forms", updatedAt: "2026-01-30" },
];

export const dashboardStats = {
  loggedInToday: 8,
  lateArrivals: 2,
  notYetLoggedIn: 3,
  totalEmployees: 13,
  pendingLeaves: 5,
  activeProjects: 3,
  presentToday: 10,
};
