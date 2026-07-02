import {
  Announcement,
  Payslip,
  AttendanceRecord,
  AttendanceStatus,
  Employee,
  Holiday,
  LeaveRequest,
  LeaveStatus,
  Project,
  Timesheet,
} from "../types";

export const BASE_URL = "https://hrms-backend-biit.onrender.com";
export const AUTH_STORAGE_KEY = "sync_hr_access_token";

export function getHeaders(email: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    sync_hr_access_token: email,
  };
}

type RequestOptions = Omit<RequestInit, "headers"> & {
  email: string;
  headers?: Record<string, string>;
};

async function request<T>(path: string, options: RequestOptions): Promise<T> {
  const { email, headers, ...rest } = options;
  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...getHeaders(email),
      ...headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.message || body.error || message;
    } catch {
      try {
        message = await response.text();
      } catch {
        // keep default
      }
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return [] as T;
  }

  const text = await response.text();
  if (!text) {
    return [] as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}

export function normalizeList<T>(data: unknown): T[] {
  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (Array.isArray(record.data)) return record.data as T[];
    if (Array.isArray(record.items)) return record.items as T[];
    if (Array.isArray(record.results)) return record.results as T[];
    if (Array.isArray(record.entities)) return record.entities as T[];
  }
  return [];
}

// --- Raw API shapes ---

export interface ApiLoginBody {
  email: string;
  password: string;
}

export interface ApiLeaveRequest {
  id: string;
  leave_type?: string;
  start_date?: string;
  end_date?: string;
  status?: string;
  employee_email?: string;
  employee_name?: string;
  reason?: string;
  notes?: string;
  created_by?: string;
}

export interface ApiAttendance {
  id?: string;
  status?: string;
  date?: string;
  check_in?: string;
  check_out?: string;
  employee_email?: string;
  employee_name?: string;
  created_by?: string;
  created_date?: string;
}

export interface ApiEmployee {
  id?: string;
  email?: string;
  name?: string;
  full_name?: string;
  role?: string;
  department?: string;
  status?: string;
  phone?: string;
  join_date?: string;
  created_date?: string;
}

export interface ApiTimesheet {
  id: string;
  date?: string;
  hours?: number;
  employee_email?: string;
  employee_name?: string;
  project?: string;
  status?: string;
  week?: string;
}

export interface ApiHoliday {
  id: string;
  name?: string;
  date?: string;
  type?: string;
  day?: string;
}

export interface ApiAnnouncement {
  id: string;
  title?: string;
  content?: string;
  description?: string;
  priority?: string;
  category?: string;
  created_date?: string;
  date?: string;
  created_by?: string;
  status?: string;
}

export interface ApiProject {
  id: string;
  name?: string;
  description?: string;
  status?: string;
  priority?: string;
  start_date?: string;
  end_date?: string;
  manager_email?: string;
  manager_name?: string;
  progress?: number;
  team_members?: string[];
  created_date?: string;
}

export interface ApiShift {
  id?: string;
  shift_name?: string;
  shift_date?: string;
  employee_email?: string;
  employee_name?: string;
  start_time?: string;
  end_time?: string;
  location?: string;
  status?: string;
}

export interface ApiNotification {
  id: string;
  type?: string;
  status?: string;
  recipient_email?: string;
  recipient_name?: string;
  actor_email?: string;
  actor_name?: string;
  title?: string;
  message?: string;
  entity_name?: string;
  entity_id?: string;
  created_date?: string;
  updated_date?: string;
}

export interface ApiPayslip {
  id: string;
  employee_email?: string;
  employee_name?: string;
  employee_id?: string;
  month: string;
  year: number;
  designation?: string;
  department?: string;
  gross_salary: number;
  net_salary: number;
  pf_deduction?: number;
  professional_tax?: number;
  tax_deduction?: number;
  insurance_deduction?: number;
  other_deductions?: number;
  status: string;
}

export interface ApiPerformanceReview {
  id: string;
  employee_email?: string;
  employee_name?: string;
  reviewer_email?: string;
  reviewer_name?: string;
  review_period?: string;
  review_type?: string;
  due_date?: string;
  overall_rating?: number;
  technical_rating?: number;
  communication_rating?: number;
  teamwork_rating?: number;
  leadership_rating?: number;
  strengths?: string;
  areas_of_improvement?: string;
  manager_feedback?: string;
  status?: string;
  created_by?: string;
  created_date?: string;
}

export interface ApiGoal {
  id: string;
  employee_email?: string;
  title?: string;
  description?: string;
  status?: string;
  progress?: number;
  due_date?: string;
}

export interface ApiFeedbackRequest {
  id: string;
  employee_email?: string;
  requested_by?: string;
  status?: string;
  created_date?: string;
}

export interface ApiBenefitEnrollment {
  id?: string;
  plan_name?: string;
  relationship?: string;
  employee_email?: string;
  status?: string;
}

export interface ApiAsset {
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

export interface ApiWarehouseItem {
  id: string;
  name?: string;
  category?: string;
  quantity?: number;
  available?: number;
  location?: string;
}

export interface ApiDepartmentAssessment {
  id: string;
  department?: string;
  asset_id?: string;
  asset_name?: string;
  assigned_to?: string;
  status?: string;
}

export interface AgentMessage {
  id: string;
  employee_email: string;
  employee_name: string;
  question: string;
  answer: string;
  topic: string;
  confidence: number;
  escalated: boolean;
  ticket_id: string;
  sources: string[];
  created_date: string;
}

export interface AgentReply {
  id: string;
  answer: string;
  topic: string;
  confidence: number;
  sources: string[];
  escalated: boolean;
  ticket: Record<string, unknown> | null;
}

export interface ApiTicketRequest {
  id: string;
  ticket_code: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  employee_email: string;
  employee_name: string;
  created_date: string;
}

export interface AttendanceCalendarResponse {
  employee_email: string;
  month: number;
  year: number;
  attendance: { id: string; employee_email: string; date: string; clock_in: string; status: string }[];
  leaves: { id: string; employee_email: string; employee_name: string; leave_type: string; start_date: string; end_date: string; status: string }[];
  holidays: { id: string; date: string; name?: string }[];
}

export interface CreateEmployeePayload {
  full_name: string;
  email: string;
  role: string;
  department: string;
  designation: string;
  phone: string;
  location: string;
  work_mode: string;
}

// --- Mappers ---

const leaveStatusMap = (status?: string): LeaveStatus => {
  const s = (status || "pending").toLowerCase();
  if (s === "approved") return "approved";
  if (s === "rejected" || s === "declined") return "rejected";
  return "pending";
};

const attendanceStatusMap = (status?: string): AttendanceStatus => {
  const s = (status || "present").toLowerCase();
  if (s === "absent") return "absent";
  if (s === "late") return "late";
  return "present";
};

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const daysBetween = (start: string, end: string) => {
  if (!start || !end) return 1;
  const a = new Date(start);
  const b = new Date(end);
  const diff = Math.abs(b.getTime() - a.getTime());
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
};

function getWeekNumber(d: Date) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export const mapLeaveRequest = (raw: ApiLeaveRequest): LeaveRequest => {
  const fromDate = raw.start_date || "";
  const toDate = raw.end_date || fromDate;
  const employeeName = raw.employee_name || raw.employee_email || raw.created_by || "Unknown";
  return {
    id: raw.id,
    employeeId: raw.employee_email || raw.created_by || raw.id,
    employeeName,
    role: "Employee",
    leaveType: raw.leave_type || "casual",
    fromDate,
    toDate,
    days: daysBetween(fromDate, toDate),
    reason: raw.reason || raw.notes || "",
    status: leaveStatusMap(raw.status),
  };
};

export const mapAttendance = (raw: ApiAttendance, index: number): AttendanceRecord => {
  const date =
    raw.date ||
    (raw.created_date ? raw.created_date.split("T")[0] : new Date().toISOString().split("T")[0]);
  const employeeName = raw.employee_name || raw.employee_email || raw.created_by || "Unknown";
  const status = attendanceStatusMap(raw.status);
  return {
    id: raw.id || `att-${index}-${date}-${raw.created_by || "user"}`,
    employeeId: raw.employee_email || raw.created_by || `emp-${index}`,
    employeeName,
    date,
    status,
    checkIn: raw.check_in || (status === "absent" ? "" : status === "late" ? "10:15" : "09:00"),
    checkOut: raw.check_out || (status === "absent" ? "" : "18:00"),
  };
};

export const mapEmployee = (raw: ApiEmployee): Employee => {
  const name = raw.name || raw.full_name || raw.email || "Employee";
  const email = raw.email || raw.id || "";
  return {
    id: raw.id || email,
    name,
    role: raw.role || "Employee",
    department: raw.department || "General",
    status: raw.status || "Active",
    avatar: initials(name),
    email,
    phone: raw.phone || "",
    joinDate: raw.join_date || (raw.created_date ? raw.created_date.split("T")[0] : ""),
  };
};

export const mapTimesheet = (raw: ApiTimesheet): Timesheet => {
  const status = (raw.status || "draft").toLowerCase();
  const mappedStatus =
    status === "approved" ? "approved" : status === "submitted" ? "submitted" : "draft";
  const date = raw.date || "";
  const weekDate = date ? new Date(date) : new Date();
  const weekNum = getWeekNumber(weekDate);
  return {
    id: raw.id,
    employeeName: raw.employee_name || raw.employee_email || "Unknown",
    project: raw.project || "General",
    hours: raw.hours ?? 0,
    date,
    week: raw.week || `Week ${weekNum}`,
    status: mappedStatus,
  };
};

export const mapHoliday = (raw: ApiHoliday): Holiday => {
  const date = raw.date || "";
  const day = raw.day || (date ? new Date(date).toLocaleDateString("en-US", { weekday: "long" }) : "");
  return {
    id: raw.id,
    name: raw.name || "Holiday",
    date,
    day,
  };
};

export const mapAnnouncement = (raw: ApiAnnouncement): Announcement => {
  const date =
    raw.date ||
    (raw.created_date ? raw.created_date.split("T")[0] : new Date().toISOString().split("T")[0]);
  return {
    id: raw.id,
    title: raw.title || "Announcement",
    description: raw.content || raw.description || "",
    category: raw.category || raw.priority || "General",
    date,
  };
};

export const mapProject = (raw: ApiProject): Project => ({
  id: raw.id,
  name: raw.name || "Project",
  team: raw.team_members || [],
  status: raw.status || "Active",
  progress: raw.progress ?? 0,
  deadline: raw.end_date || raw.start_date || "",
});

export const mapPayslip = (raw: ApiPayslip): Payslip => {
  const taxAndPf =
    (raw.pf_deduction || 0) +
    (raw.professional_tax || 0) +
    (raw.tax_deduction || 0) +
    (raw.insurance_deduction || 0) +
    (raw.other_deductions || 0);
  return {
    id: raw.id,
    employeeEmail: raw.employee_email || "",
    employeeName: raw.employee_name || raw.employee_email || "Unknown",
    employeeId: raw.employee_id || "",
    month: raw.month,
    year: raw.year,
    designation: raw.designation || "",
    department: raw.department || "General",
    grossSalary: raw.gross_salary || 0,
    netSalary: raw.net_salary || 0,
    taxAndPf,
    status: raw.status || "draft",
  };
};

// --- Login ---

export async function login(email: string, password: string): Promise<unknown> {
  const response = await fetch(`${BASE_URL}/api/auth/signin`, {
    method: "POST",
    headers: getHeaders(email),
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error("Invalid email or password");
  }

  try {
    return await response.json();
  } catch {
    return { email };
  }
}

// --- Attendance ---

export async function getAttendance(email: string): Promise<AttendanceRecord[]> {
  const data = await request<unknown>("/api/entities/Attendance", { email, method: "GET" });
  return normalizeList<ApiAttendance>(data).map(mapAttendance);
}

export async function punchIn(email: string, data: Record<string, unknown>): Promise<ApiAttendance> {
  return request<ApiAttendance>("/api/entities/Attendance", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function punchOut(email: string, id: string, data: Record<string, unknown>): Promise<ApiAttendance> {
  return request<ApiAttendance>(`/api/entities/Attendance/${id}`, {
    email,
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function getAttendanceCalendar(email: string, month: number, year: number): Promise<AttendanceCalendarResponse> {
  const data = await request<AttendanceCalendarResponse>(`/api/attendance/calendar?employee_email=${encodeURIComponent(email)}&month=${month}&year=${year}`, { email, method: "GET" });
  return data;
}

export async function getAttendanceAdjustments(email: string): Promise<unknown[]> {
  const data = await request<unknown>("/api/entities/AttendanceAdjustmentRequest", { email, method: "GET" });
  return normalizeList<unknown>(data);
}

// --- Employees ---

export async function getEmployees(email: string): Promise<Employee[]> {
  const data = await request<unknown>("/api/entities/Employee", { email, method: "GET" });
  return normalizeList<ApiEmployee>(data).map(mapEmployee);
}

export async function getEmployeeProfiles(email: string): Promise<Employee[]> {
  const data = await request<unknown>("/api/entities/EmployeeProfile", { email, method: "GET" });
  return normalizeList<ApiEmployee>(data).map(mapEmployee);
}

export async function getMyProfile(email: string): Promise<ApiEmployee | null> {
  const profiles = await getEmployeeProfiles(email);
  return profiles[0] || null;
}

export async function createEmployee(email: string, data: CreateEmployeePayload): Promise<unknown> {
  return request<unknown>("/api/users/invite", {
    email,
    method: "POST",
    body: JSON.stringify({
      full_name: data.full_name,
      email: data.email,
      role: data.role || "employee",
      department: data.department,
      designation: data.designation,
      phone: data.phone,
      location: data.location || "",
      work_mode: data.work_mode || "onsite",
      company_id: "",
      company_name: "",
      vendor_name: "",
      manager_email: "",
      address: "",
      emergency_contact: "",
      alternate_phone: "",
      personal_email: "",
      date_of_birth: "",
      gender: "",
      blood_group: "",
      bank_name: "",
      bank_account_number: "",
      bank_ifsc: "",
      pan_number: "",
      aadhaar_number: "",
      highest_education: "",
      education_institute: "",
      date_of_joining: "",
      probation_end_date: "",
      onboarding_status: "preboarding",
      employment_status: "active",
      generate_document_link: true,
      frontend_base_url: "https://yellow-dune-07933b41e.7.azurestaticapps.net",
    }),
  });
}

export async function updateEmployeeProfile(email: string, id: string, data: Record<string, unknown>): Promise<ApiEmployee> {
  return request<ApiEmployee>(`/api/entities/EmployeeProfile/${id}`, {
    email,
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// --- Leave ---

export async function getLeaveRequests(email: string): Promise<LeaveRequest[]> {
  const data = await request<unknown>("/api/entities/LeaveRequest", { email, method: "GET" });
  return normalizeList<ApiLeaveRequest>(data).map(mapLeaveRequest);
}

export async function getLeaveApplications(email: string): Promise<LeaveRequest[]> {
  const data = await request<unknown>("/api/entities/LeaveApplication", { email, method: "GET" });
  return normalizeList<ApiLeaveRequest>(data).map(mapLeaveRequest);
}

export async function createLeaveRequest(email: string, data: Record<string, unknown>): Promise<ApiLeaveRequest> {
  return request<ApiLeaveRequest>("/api/entities/LeaveRequest", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateLeaveStatusApi(email: string, id: string, status: string): Promise<void> {
  await request<void>(`/api/entities/LeaveRequest/${id}`, {
    email,
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// --- Timesheet ---

export async function getTimesheets(email: string): Promise<Timesheet[]> {
  const data = await request<unknown>("/api/entities/Timesheet", { email, method: "GET" });
  return normalizeList<ApiTimesheet>(data).map(mapTimesheet);
}

// --- Holiday ---

export async function getHolidays(email: string): Promise<Holiday[]> {
  const data = await request<unknown>("/api/entities/Holiday", { email, method: "GET" });
  return normalizeList<ApiHoliday>(data).map(mapHoliday);
}

export async function createHoliday(email: string, data: Record<string, unknown>): Promise<ApiHoliday> {
  return request<ApiHoliday>("/api/entities/Holiday", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Announcements ---

export async function getAnnouncements(email: string): Promise<Announcement[]> {
  const data = await request<unknown>("/api/entities/Announcement", { email, method: "GET" });
  return normalizeList<ApiAnnouncement>(data).map(mapAnnouncement);
}

export async function createAnnouncement(email: string, announcementData: Record<string, unknown>): Promise<any> {
  const data = await request<any>("/api/entities/Announcement", {
    email,
    method: "POST",
    body: JSON.stringify(announcementData),
  });
  return data;
}

export async function deleteAnnouncement(email: string, id: string): Promise<void> {
  await request<void>(`/api/entities/Announcement/${id}`, {
    email,
    method: "DELETE",
  });
}

// --- Projects ---

export async function getProjects(email: string): Promise<Project[]> {
  const data = await request<unknown>("/api/entities/Project", { email, method: "GET" });
  return normalizeList<ApiProject>(data).map(mapProject);
}

export async function createProject(email: string, data: Record<string, unknown>): Promise<Project> {
  const raw = await request<ApiProject>("/api/entities/Project", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
  return mapProject(raw);
}

// --- Shifts ---

export async function getShifts(email: string): Promise<ApiShift[]> {
  const data = await request<unknown>("/api/entities/Shift", { email, method: "GET" });
  return normalizeList<ApiShift>(data);
}

export async function createShift(email: string, data: Record<string, unknown>): Promise<ApiShift> {
  return request<ApiShift>("/api/entities/Shift", {
    email,
    method: "POST",
    body: JSON.stringify({ ...data, status: "scheduled" }),
  });
}

// --- Notifications ---

export async function getNotifications(email: string): Promise<ApiNotification[]> {
  const filters = encodeURIComponent(JSON.stringify({ recipient_email: email }));
  const data = await request<unknown>(`/api/entities/Notification?filters=${filters}`, { email, method: "GET" });
  return normalizeList<ApiNotification>(data);
}

export async function markNotificationRead(email: string, id: string): Promise<ApiNotification> {
  return request<ApiNotification>(`/api/entities/Notification/${id}`, {
    email,
    method: "PUT",
    body: JSON.stringify({ status: "read" }),
  });
}

// --- Payslip ---

export async function getPayslips(email: string): Promise<Payslip[]> {
  const data = await request<unknown>("/api/entities/Payslip", { email, method: "GET" });
  return normalizeList<ApiPayslip>(data).map(mapPayslip);
}

export async function createPayslip(email: string, payslipData: Record<string, unknown>): Promise<Payslip> {
  const data = await request<ApiPayslip>("/api/entities/Payslip", {
    email,
    method: "POST",
    body: JSON.stringify(payslipData),
  });
  return mapPayslip(data);
}

// --- Benefits ---

export async function createBenefitEnrollment(email: string, data: Record<string, unknown>): Promise<ApiBenefitEnrollment> {
  return request<ApiBenefitEnrollment>("/api/entities/BenefitEnrollment", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Performance ---

export async function getPerformanceReviews(email: string): Promise<ApiPerformanceReview[]> {
  const data = await request<unknown>("/api/entities/PerformanceReview", { email, method: "GET" });
  return normalizeList<ApiPerformanceReview>(data);
}

export async function createPerformanceReview(email: string, data: Record<string, unknown>): Promise<ApiPerformanceReview> {
  return request<ApiPerformanceReview>("/api/entities/PerformanceReview", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Goals ---

export async function getGoals(email: string): Promise<ApiGoal[]> {
  const data = await request<unknown>("/api/entities/Goal", { email, method: "GET" });
  return normalizeList<ApiGoal>(data);
}

export async function createGoal(email: string, data: Record<string, unknown>): Promise<ApiGoal> {
  return request<ApiGoal>("/api/entities/Goal", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Feedback ---

export async function getFeedbackRequests(email: string): Promise<ApiFeedbackRequest[]> {
  const data = await request<unknown>("/api/entities/FeedbackRequest", { email, method: "GET" });
  return normalizeList<ApiFeedbackRequest>(data);
}

// --- HR Virtual Agent ---

export async function getAgentMessages(email: string, limit: number = 20): Promise<AgentMessage[]> {
  const response = await fetch(`${BASE_URL}/api/hr-virtual-agent/messages?limit=${limit}`, {
    method: "GET",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${email}` },
  });
  if (!response.ok) throw new Error("Authentication required");
  const data = await response.json();
  return normalizeList<AgentMessage>(data);
}

export async function sendAgentMessage(email: string, message: string, escalate: boolean = false): Promise<AgentReply> {
  const response = await fetch(`${BASE_URL}/api/hr-virtual-agent/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${email}` },
    body: JSON.stringify({ message, escalate }),
  });
  if (!response.ok) throw new Error("Failed to send message");
  return response.json();
}

// --- Tickets ---

export async function getTicketRequests(email: string): Promise<ApiTicketRequest[]> {
  const data = await request<unknown>("/api/entities/TicketRequest", { email, method: "GET" });
  return normalizeList<ApiTicketRequest>(data);
}

// --- Assets ---

export async function getAssets(email: string): Promise<ApiAsset[]> {
  const data = await request<unknown>("/api/entities/Asset", { email, method: "GET" });
  return normalizeList<ApiAsset>(data);
}

export async function createAsset(email: string, data: Record<string, unknown>): Promise<ApiAsset> {
  return request<ApiAsset>("/api/entities/Asset", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function patchAsset(email: string, id: string, data: Record<string, unknown>): Promise<ApiAsset> {
  return request<ApiAsset>(`/api/entities/Asset/${id}`, {
    email,
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function getAssetLogs(email: string): Promise<unknown[]> {
  const data = await request<unknown>("/api/entities/AssetLog", { email, method: "GET" });
  return normalizeList<unknown>(data);
}

export async function createAssetLog(email: string, data: Record<string, unknown>): Promise<unknown> {
  return request<unknown>("/api/entities/AssetLog", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Warehouse ---

export async function getWarehouseItems(email: string): Promise<ApiWarehouseItem[]> {
  const data = await request<unknown>("/api/entities/WarehouseItem", { email, method: "GET" });
  return normalizeList<ApiWarehouseItem>(data);
}

// --- Department Assessment ---

export async function getDepartmentAssessments(email: string): Promise<ApiDepartmentAssessment[]> {
  const data = await request<unknown>("/api/entities/DepartmentAssessment", { email, method: "GET" });
  return normalizeList<ApiDepartmentAssessment>(data);
}

export default {
  BASE_URL,
  AUTH_STORAGE_KEY,
  getHeaders,
  login,
  getAttendance,
  getEmployees,
  getEmployeeProfiles,
  getLeaveRequests,
  getLeaveApplications,
  getTimesheets,
  getHolidays,
  getAnnouncements,
  getProjects,
  getShifts,
  getNotifications,
  markNotificationRead,
  getAttendanceAdjustments,
  punchIn,
  punchOut,
  getAgentMessages,
  sendAgentMessage,
  getTicketRequests,
  createLeaveRequest,
  getMyProfile,
  createEmployee,
  updateEmployeeProfile,
  createBenefitEnrollment,
  getPayslips,
  createShift,
  getAssets,
  getWarehouseItems,
  getDepartmentAssessments,
  createAsset,
  patchAsset,
  createAssetLog,
  getAssetLogs,
  getPerformanceReviews,
  createPerformanceReview,
  getGoals,
  createGoal,
  getFeedbackRequests,
  createAnnouncement,
  deleteAnnouncement,
  createPayslip,
  createHoliday,
  updateLeaveStatusApi,
  createProject,
  getAttendanceCalendar,
};