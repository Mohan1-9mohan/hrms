import {
  Announcement,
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
  shift_type?: string;
  employee_email?: string;
  employee_name?: string;
  start_time?: string;
  end_time?: string;
  date?: string;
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

function getWeekNumber(d: Date) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

//login api's irruku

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

export async function getAttendance(email: string): Promise<AttendanceRecord[]> {
  const data = await request<unknown>("/api/entities/Attendance", { email, method: "GET" });
  return normalizeList<ApiAttendance>(data).map(mapAttendance);
}

export async function getEmployees(email: string): Promise<Employee[]> {
  const data = await request<unknown>("/api/entities/Employee", { email, method: "GET" });
  return normalizeList<ApiEmployee>(data).map(mapEmployee);
}

export async function getEmployeeProfiles(email: string): Promise<Employee[]> {
  const data = await request<unknown>("/api/entities/EmployeeProfile", { email, method: "GET" });
  return normalizeList<ApiEmployee>(data).map(mapEmployee);
}

export async function getLeaveRequests(email: string): Promise<LeaveRequest[]> {
  const data = await request<unknown>("/api/entities/LeaveRequest", { email, method: "GET" });
  return normalizeList<ApiLeaveRequest>(data).map(mapLeaveRequest);
}

export async function getLeaveApplications(email: string): Promise<LeaveRequest[]> {
  const data = await request<unknown>("/api/entities/LeaveApplication", { email, method: "GET" });
  return normalizeList<ApiLeaveRequest>(data).map(mapLeaveRequest);
}

export async function getTimesheets(email: string): Promise<Timesheet[]> {
  const data = await request<unknown>("/api/entities/Timesheet", { email, method: "GET" });
  return normalizeList<ApiTimesheet>(data).map(mapTimesheet);
}

export async function getHolidays(email: string): Promise<Holiday[]> {
  const data = await request<unknown>("/api/entities/Holiday", { email, method: "GET" });
  return normalizeList<ApiHoliday>(data).map(mapHoliday);
}

export async function getAnnouncements(email: string): Promise<Announcement[]> {
  const data = await request<unknown>("/api/entities/Announcement", { email, method: "GET" });
  return normalizeList<ApiAnnouncement>(data).map(mapAnnouncement);
}

export async function getProjects(email: string): Promise<Project[]> {
  const data = await request<unknown>("/api/entities/Project", { email, method: "GET" });
  return normalizeList<ApiProject>(data).map(mapProject);
}

export async function getShifts(email: string): Promise<ApiShift[]> {
  const data = await request<unknown>("/api/entities/Shift", { email, method: "GET" });
  return normalizeList<ApiShift>(data);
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

export async function getAttendanceAdjustments(email: string): Promise<unknown[]> {
  const data = await request<unknown>("/api/entities/AttendanceAdjustmentRequest", {
    email,
    method: "GET",
  });
  return normalizeList<unknown>(data);
}

export async function punchIn(
  email: string,
  data: Record<string, unknown>
): Promise<ApiAttendance> {
  return request<ApiAttendance>("/api/entities/Attendance", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function punchOut(
  email: string,
  id: string,
  data: Record<string, unknown>
): Promise<ApiAttendance> {
  return request<ApiAttendance>(`/api/entities/Attendance/${id}`, {
    email,
    method: "PUT",
    body: JSON.stringify(data),
  });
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

export async function getTicketRequests(email: string): Promise<ApiTicketRequest[]> {
  const data = await request<unknown>("/api/entities/TicketRequest", { email, method: "GET" });
  return normalizeList<ApiTicketRequest>(data);
}
export interface ApiBenefitEnrollment {
  id?: string;
  plan_name?: string;
  relationship?: string;
  employee_email?: string;
  status?: string;
}

export async function createLeaveRequest(
  email: string,
  data: Record<string, unknown>
): Promise<ApiLeaveRequest> {
  return request<ApiLeaveRequest>("/api/entities/LeaveRequest", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getMyProfile(email: string): Promise<ApiEmployee | null> {
  const profiles = await getEmployeeProfiles(email);
  return profiles[0] || null;
}

export async function updateEmployeeProfile(
  email: string,
  id: string,
  data: Record<string, unknown>
): Promise<ApiEmployee> {
  return request<ApiEmployee>(`/api/entities/EmployeeProfile/${id}`, {
    email,
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// NOTE: "BenefitEnrollment" is a best-guess entity name following your
// existing REST convention. Update the path below if your backend uses
// a different one (e.g. /api/entities/Benefit).
export async function createBenefitEnrollment(
  email: string,
  data: Record<string, unknown>
): Promise<ApiBenefitEnrollment> {
  return request<ApiBenefitEnrollment>("/api/entities/BenefitEnrollment", {
    email,
    method: "POST",
    body: JSON.stringify(data),
  });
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
  updateEmployeeProfile,
  createBenefitEnrollment,
};
