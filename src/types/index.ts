export type UserRole = "admin" | "hr";

export type LeaveStatus = "pending" | "approved" | "rejected";
export type AttendanceStatus = "present" | "absent" | "late";
export type TimesheetStatus = "draft" | "submitted" | "approved";
export type ActivityStatus = "draft" | "approved";

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  status: string;
  avatar: string;
  email: string;
  phone: string;
  joinDate: string;
}

export interface Payslip {
  id: string;
  employeeEmail: string;
  employeeName: string;
  employeeId: string;
  month: string;
  year: number;
  designation: string;
  department: string;
  grossSalary: number;
  netSalary: number;
  taxAndPf: number;
  status: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
}

export interface Project {
  id: string;
  name: string;
  team: string[];
  status: string;
  progress: number;
  deadline: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  day: string;
}

export interface Timesheet {
  id: string;
  employeeName: string;
  project: string;
  hours: number;
  date: string;
  week: string;
  status: TimesheetStatus;
}

export interface ShiftAssignment {
  id: string;
  employeeName: string;
  shiftType: "Morning" | "Evening" | "Night";
  startTime: string;
  endTime: string;
  date: string;
}

export interface ActivityItem {
  id: string;
  message: string;
  time: string;
  status: ActivityStatus;
}

export interface PerformanceReview {
  id: string;
  employeeName: string;
  role: string;
  rating: number;
  comment: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  progress: number;
  duration: string;
}

export interface HRDocument {
  id: string;
  title: string;
  category: "Policies" | "Templates" | "Forms";
  updatedAt: string;
}

export interface ThemeColors {
  primary: string;
  dark: string;
  light: string;
  sidebarBg: string;
  activeItemBg: string;
  activeItemText: string;
  background: string;
  cardBg: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  portalLabel: string;
}

export interface Asset {
  id: string;
  name?: string;
  asset_tag?: string;
  category?: string;
  status?: string;
  assigned_to?: string;
  assigned_email?: string;
  department?: string;
  location?: string;
  purchase_date?: string;
  created_date?: string;
}

export interface WarehouseItem {
  id: string;
  name?: string;
  category?: string;
  quantity?: number;
  available?: number;
  location?: string;
}

export interface DepartmentAssessment {
  id: string;
  department?: string;
  asset_id?: string;
  asset_name?: string;
  assigned_to?: string;
  status?: string;
}

