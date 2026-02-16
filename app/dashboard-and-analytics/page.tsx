"use client";

import React, { useState, useMemo, useCallback } from "react";

// ==================== TYPES ====================

type Role = "Admin" | "HR" | "Employee";
type Department = "Engineering" | "Marketing" | "Sales" | "HR" | "Finance" | "Operations";
type LeaveStatus = "Approved" | "Pending" | "Rejected";
type AttendanceStatus = "Present" | "Absent" | "Late" | "On Leave";
type ActivityType = "hire" | "leave" | "promotion" | "termination" | "attendance" | "department_change";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: Department;
  position: string;
  joinDate: string;
  salary: number;
  status: "Active" | "Inactive";
  attendanceStatus: AttendanceStatus;
  avatar: string;
}

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: "Sick" | "Casual" | "Annual" | "Maternity" | "Paternity";
  startDate: string;
  endDate: string;
  status: LeaveStatus;
  reason: string;
}

interface ActivityItem {
  id: string;
  type: ActivityType;
  message: string;
  timestamp: string;
  employeeName: string;
  department: Department;
}

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: string;
  color: string;
}

interface DepartmentStat {
  department: Department;
  headcount: number;
  avgSalary: number;
  attendanceRate: number;
  openPositions: number;
}

interface MonthlyTrend {
  month: string;
  hires: number;
  terminations: number;
  leaveRequests: number;
  attendanceRate: number;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: "High" | "Medium" | "Low";
  createdAt: string;
  createdBy: string;
}

// ==================== MOCK DATA ====================

const MOCK_EMPLOYEES: Employee[] = [
  { id: "EMP001", name: "Arun Kumar", email: "arun.kumar@zertain.com", role: "Admin", department: "Engineering", position: "Engineering Manager", joinDate: "2022-01-15", salary: 145000, status: "Active", attendanceStatus: "Present", avatar: "AK" },
  { id: "EMP002", name: "Priya Sharma", email: "priya.sharma@zertain.com", role: "HR", department: "HR", position: "HR Director", joinDate: "2021-06-01", salary: 130000, status: "Active", attendanceStatus: "Present", avatar: "PS" },
  { id: "EMP003", name: "Rahul Patel", email: "rahul.patel@zertain.com", role: "Employee", department: "Sales", position: "Sales Executive", joinDate: "2023-03-10", salary: 75000, status: "Active", attendanceStatus: "Late", avatar: "RP" },
  { id: "EMP004", name: "Sneha Reddy", email: "sneha.reddy@zertain.com", role: "Employee", department: "Marketing", position: "Marketing Specialist", joinDate: "2023-07-22", salary: 68000, status: "Active", attendanceStatus: "Present", avatar: "SR" },
  { id: "EMP005", name: "Vikram Singh", email: "vikram.singh@zertain.com", role: "Employee", department: "Finance", position: "Financial Analyst", joinDate: "2022-11-05", salary: 85000, status: "Active", attendanceStatus: "On Leave", avatar: "VS" },
  { id: "EMP006", name: "Meera Nair", email: "meera.nair@zertain.com", role: "Employee", department: "Engineering", position: "Senior Developer", joinDate: "2022-04-18", salary: 120000, status: "Active", attendanceStatus: "Present", avatar: "MN" },
  { id: "EMP007", name: "Karthik Iyer", email: "karthik.iyer@zertain.com", role: "Employee", department: "Operations", position: "Operations Lead", joinDate: "2023-01-30", salary: 92000, status: "Inactive", attendanceStatus: "Absent", avatar: "KI" },
  { id: "EMP008", name: "Divya Menon", email: "divya.menon@zertain.com", role: "Employee", department: "Engineering", position: "QA Engineer", joinDate: "2024-02-12", salary: 72000, status: "Active", attendanceStatus: "Present", avatar: "DM" },
];

const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: "LR001", employeeId: "EMP005", employeeName: "Vikram Singh", type: "Annual", startDate: "2026-02-16", endDate: "2026-02-20", status: "Approved", reason: "Family vacation" },
  { id: "LR002", employeeId: "EMP003", employeeName: "Rahul Patel", type: "Sick", startDate: "2026-02-18", endDate: "2026-02-19", status: "Pending", reason: "Medical appointment" },
  { id: "LR003", employeeId: "EMP006", employeeName: "Meera Nair", type: "Casual", startDate: "2026-02-22", endDate: "2026-02-22", status: "Pending", reason: "Personal work" },
  { id: "LR004", employeeId: "EMP004", employeeName: "Sneha Reddy", type: "Annual", startDate: "2026-03-01", endDate: "2026-03-05", status: "Approved", reason: "Travel plans" },
  { id: "LR005", employeeId: "EMP008", employeeName: "Divya Menon", type: "Sick", startDate: "2026-02-10", endDate: "2026-02-11", status: "Rejected", reason: "Insufficient leave balance" },
  { id: "LR006", employeeId: "EMP001", employeeName: "Arun Kumar", type: "Casual", startDate: "2026-02-25", endDate: "2026-02-25", status: "Pending", reason: "Errands" },
];

const MOCK_ACTIVITIES: ActivityItem[] = [
  { id: "ACT001", type: "hire", message: "New employee onboarded", timestamp: "2026-02-16T09:30:00", employeeName: "Divya Menon", department: "Engineering" },
  { id: "ACT002", type: "leave", message: "Leave request approved", timestamp: "2026-02-16T08:45:00", employeeName: "Vikram Singh", department: "Finance" },
  { id: "ACT003", type: "promotion", message: "Promoted to Senior Developer", timestamp: "2026-02-15T16:00:00", employeeName: "Meera Nair", department: "Engineering" },
  { id: "ACT004", type: "attendance", message: "Marked late arrival", timestamp: "2026-02-16T10:15:00", employeeName: "Rahul Patel", department: "Sales" },
  { id: "ACT005", type: "department_change", message: "Transferred to Operations", timestamp: "2026-02-15T14:30:00", employeeName: "Karthik Iyer", department: "Operations" },
  { id: "ACT006", type: "leave", message: "Leave request submitted", timestamp: "2026-02-16T07:00:00", employeeName: "Rahul Patel", department: "Sales" },
  { id: "ACT007", type: "termination", message: "Employment terminated", timestamp: "2026-02-14T11:00:00", employeeName: "Karthik Iyer", department: "Operations" },
  { id: "ACT008", type: "hire", message: "Offer letter sent", timestamp: "2026-02-15T10:00:00", employeeName: "New Candidate", department: "Marketing" },
];

const MOCK_DEPARTMENT_STATS: DepartmentStat[] = [
  { department: "Engineering", headcount: 24, avgSalary: 112000, attendanceRate: 94.5, openPositions: 3 },
  { department: "Marketing", headcount: 12, avgSalary: 72000, attendanceRate: 91.2, openPositions: 1 },
  { department: "Sales", headcount: 18, avgSalary: 78000, attendanceRate: 88.7, openPositions: 2 },
  { department: "HR", headcount: 6, avgSalary: 95000, attendanceRate: 97.1, openPositions: 0 },
  { department: "Finance", headcount: 10, avgSalary: 89000, attendanceRate: 93.8, openPositions: 1 },
  { department: "Operations", headcount: 15, avgSalary: 76000, attendanceRate: 90.3, openPositions: 2 },
];

const MOCK_MONTHLY_TRENDS: MonthlyTrend[] = [
  { month: "Sep", hires: 3, terminations: 1, leaveRequests: 12, attendanceRate: 93.2 },
  { month: "Oct", hires: 5, terminations: 0, leaveRequests: 8, attendanceRate: 94.8 },
  { month: "Nov", hires: 2, terminations: 2, leaveRequests: 15, attendanceRate: 91.5 },
  { month: "Dec", hires: 1, terminations: 1, leaveRequests: 22, attendanceRate: 87.3 },
  { month: "Jan", hires: 4, terminations: 0, leaveRequests: 10, attendanceRate: 95.1 },
  { month: "Feb", hires: 2, terminations: 1, leaveRequests: 6, attendanceRate: 92.7 },
];

const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: "ANN001", title: "Q1 Town Hall Meeting", content: "Join us for the quarterly town hall on Feb 28th at 3 PM IST.", priority: "High", createdAt: "2026-02-15", createdBy: "Priya Sharma" },
  { id: "ANN002", title: "New Health Benefits", content: "Updated health insurance plans effective March 1st.", priority: "Medium", createdAt: "2026-02-14", createdBy: "Priya Sharma" },
  { id: "ANN003", title: "Office Maintenance", content: "Building maintenance scheduled for Feb 22nd weekend.", priority: "Low", createdAt: "2026-02-13", createdBy: "Karthik Iyer" },
];

const QUICK_ACTIONS: QuickAction[] = [
  { id: "QA001", label: "Add Employee", description: "Register a new employee", icon: "👤", color: "bg-blue-500" },
  { id: "QA002", label: "Approve Leave", description: "Review pending requests", icon: "✅", color: "bg-green-500" },
  { id: "QA003", label: "Run Payroll", description: "Process monthly payroll", icon: "💰", color: "bg-yellow-500" },
  { id: "QA004", label: "Generate Report", description: "Export analytics data", icon: "📊", color: "bg-purple-500" },
  { id: "QA005", label: "Send Announcement", description: "Broadcast to all staff", icon: "📢", color: "bg-red-500" },
  { id: "QA006", label: "Mark Attendance", description: "Today's attendance", icon: "📋", color: "bg-indigo-500" },
];

// ==================== UTILITY FUNCTIONS ====================

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  const now = new Date("2026-02-16T12:00:00");
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function getActivityIcon(type: ActivityType): string {
  const map: Record<ActivityType, string> = {
    hire: "🟢", leave: "🟡", promotion: "⬆️", termination: "🔴", attendance: "🕐", department_change: "🔄",
  };
  return map[type];
}

function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    Active: "bg-green-100 text-green-800",
    Inactive: "bg-gray-100 text-gray-800",
    Present: "bg-green-100 text-green-700",
    Absent: "bg-red-100 text-red-700",
    Late: "bg-yellow-100 text-yellow-700",
    "On Leave": "bg-blue-100 text-blue-700",
    Approved: "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    Rejected: "bg-red-100 text-red-700",
    High: "bg-red-100 text-red-700",
    Medium: "bg-yellow-100 text-yellow-700",
    Low: "bg-blue-100 text-blue-700",
  };
  return map[status] || "bg-gray-100 text-gray-700";
}

// ==================== CHART COMPONENTS ====================

function BarChart({ data, maxValue, barColor = "bg-blue-500", label }: { data: { name: string; value: number }[]; maxValue: number; barColor?: string; label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">{label}</p>
      {data.map((item) => (
        <div key={item.name} className="flex items-center gap-3">
          <span className="text-xs text-gray-600 w-20 truncate text-right">{item.name}</span>
          <div className="flex-1 bg-gray-100 rounded-full h-5 relative overflow-hidden">
            <div
              className={`${barColor} h-full rounded-full transition-all duration-700 ease-out`}
              style={{ width: `${(item.value / maxValue) * 100}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-gray-700 w-10 text-right">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function MiniBarGroup({ data }: { data: MonthlyTrend[] }) {
  const maxVal = Math.max(...data.flatMap((d) => [d.hires, d.terminations]));
  return (
    <div className="flex items-end gap-2 h-32">
      {data.map((d) => (
        <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
          <div className="flex items-end gap-0.5 h-24 w-full justify-center">
            <div className="bg-green-400 rounded-t w-3 transition-all duration-500" style={{ height: `${maxVal > 0 ? (d.hires / maxVal) * 100 : 0}%` }} title={`Hires: ${d.hires}`} />
            <div className="bg-red-400 rounded-t w-3 transition-all duration-500" style={{ height: `${maxVal > 0 ? (d.terminations / maxVal) * 100 : 0}%` }} title={`Terms: ${d.terminations}`} />
          </div>
          <span className="text-[10px] text-gray-500">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

function AttendanceGauge({ rate }: { rate: number }) {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (rate / 100) * circumference;
  const color = rate >= 95 ? "#22c55e" : rate >= 90 ? "#eab308" : "#ef4444";
  return (
    <div className="flex flex-col items-center">
      <svg width="130" height="130" className="-rotate-90">
        <circle cx="65" cy="65" r="54" stroke="#e5e7eb" strokeWidth="10" fill="none" />
        <circle cx="65" cy="65" r="54" stroke={color} strokeWidth="10" fill="none" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
      </svg>
      <span className="text-2xl font-bold text-gray-800 -mt-20">{rate}%</span>
      <span className="text-xs text-gray-500 mt-6">Attendance Rate</span>
    </div>
  );
}

function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((a, b) => a + b.value, 0);
  const circumference = 2 * Math.PI * 44;
  let accumulated = 0;

  return (
    <div className="flex items-center gap-4">
      <svg width="110" height="110" className="-rotate-90">
        <circle cx="55" cy="55" r="44" stroke="#f3f4f6" strokeWidth="14" fill="none" />
        {segments.map((seg) => {
          const segLen = (seg.value / total) * circumference;
          const segOffset = circumference - segLen;
          const rotation = (accumulated / total) * 360;
          accumulated += seg.value;
          return (
            <circle key={seg.label} cx="55" cy="55" r="44" stroke={seg.color} strokeWidth="14" fill="none" strokeDasharray={`${segLen} ${circumference - segLen}`} strokeDashoffset={0}
              style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "55px 55px" }} className="transition-all duration-700" />
          );
        })}
      </svg>
      <div className="space-y-1">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
            <span className="text-gray-600">{seg.label}</span>
            <span className="font-semibold text-gray-800">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SparkLine({ values, color = "#3b82f6" }: { values: number[]; color?: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const h = 40;
  const w = 120;
  const points = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

// ==================== MODAL COMPONENT ====================

function Modal({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ==================== MAIN DASHBOARD ====================

export default function DashboardAndAnalyticsPage() {
  const [currentRole, setCurrentRole] = useState<Role>("Admin");
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<Department | "All">("All");
  const [activityTypeFilter, setActivityTypeFilter] = useState<ActivityType | "all">("all");
  const [activeTab, setActiveTab] = useState<"overview" | "employees" | "leaves" | "departments">("overview");
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>(MOCK_ANNOUNCEMENTS);
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS);
  const [activities, setActivities] = useState<ActivityItem[]>(MOCK_ACTIVITIES);

  // Announcement form state
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annPriority, setAnnPriority] = useState<"High" | "Medium" | "Low">("Medium");

  // Employee form state
  const [empName, setEmpName] = useState("");
  const [empEmail, setEmpEmail] = useState("");
  const [empRole, setEmpRole] = useState<Role>("Employee");
  const [empDept, setEmpDept] = useState<Department>("Engineering");
  const [empPosition, setEmpPosition] = useState("");
  const [empSalary, setEmpSalary] = useState("");

  // Computed metrics
  const totalEmployees = employees.filter((e) => e.status === "Active").length;
  const totalOnLeave = employees.filter((e) => e.attendanceStatus === "On Leave").length;
  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending").length;
  const avgAttendance = MOCK_DEPARTMENT_STATS.reduce((a, d) => a + d.attendanceRate, 0) / MOCK_DEPARTMENT_STATS.length;
  const totalPayroll = employees.filter((e) => e.status === "Active").reduce((a, e) => a + e.salary, 0);
  const openPositions = MOCK_DEPARTMENT_STATS.reduce((a, d) => a + d.openPositions, 0);

  const filteredActivities = useMemo(() => {
    let items = activities;
    if (activityTypeFilter !== "all") items = items.filter((a) => a.type === activityTypeFilter);
    if (searchTerm) items = items.filter((a) => a.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) || a.message.toLowerCase().includes(searchTerm.toLowerCase()));
    if (departmentFilter !== "All") items = items.filter((a) => a.department === departmentFilter);
    return items;
  }, [activities, activityTypeFilter, searchTerm, departmentFilter]);

  const filteredEmployees = useMemo(() => {
    let items = employees;
    if (searchTerm) items = items.filter((e) => e.name.toLowerCase().includes(searchTerm.toLowerCase()) || e.email.toLowerCase().includes(searchTerm.toLowerCase()) || e.id.toLowerCase().includes(searchTerm.toLowerCase()));
    if (departmentFilter !== "All") items = items.filter((e) => e.department === departmentFilter);
    return items;
  }, [employees, searchTerm, departmentFilter]);

  const filteredLeaves = useMemo(() => {
    let items = leaveRequests;
    if (searchTerm) items = items.filter((l) => l.employeeName.toLowerCase().includes(searchTerm.toLowerCase()));
    if (departmentFilter !== "All") {
      const empIds = employees.filter((e) => e.department === departmentFilter).map((e) => e.id);
      items = items.filter((l) => empIds.includes(l.employeeId));
    }
    return items;
  }, [leaveRequests, searchTerm, departmentFilter, employees]);

  const handleOpenAnnouncementModal = useCallback((ann?: Announcement) => {
    if (ann) {
      setEditingAnnouncement(ann);
      setAnnTitle(ann.title);
      setAnnContent(ann.content);
      setAnnPriority(ann.priority);
    } else {
      setEditingAnnouncement(null);
      setAnnTitle("");
      setAnnContent("");
      setAnnPriority("Medium");
    }
    setShowAnnouncementModal(true);
  }, []);

  const handleSaveAnnouncement = useCallback(() => {
    if (!annTitle.trim() || !annContent.trim()) return;
    if (editingAnnouncement) {
      setAnnouncements((prev) => prev.map((a) => a.id === editingAnnouncement.id ? { ...a, title: annTitle, content: annContent, priority: annPriority } : a));
    } else {
      const newAnn: Announcement = { id: `ANN${Date.now()}`, title: annTitle, content: annContent, priority: annPriority, createdAt: "2026-02-16", createdBy: currentRole === "Admin" ? "Arun Kumar" : "Priya Sharma" };
      setAnnouncements((prev) => [newAnn, ...prev]);
    }
    setShowAnnouncementModal(false);
  }, [annTitle, annContent, annPriority, editingAnnouncement, currentRole]);

  const handleDeleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleOpenEmployeeModal = useCallback((emp?: Employee) => {
    if (emp) {
      setEditingEmployee(emp);
      setEmpName(emp.name);
      setEmpEmail(emp.email);
      setEmpRole(emp.role);
      setEmpDept(emp.department);
      setEmpPosition(emp.position);
      setEmpSalary(emp.salary.toString());
    } else {
      setEditingEmployee(null);
      setEmpName("");
      setEmpEmail("");
      setEmpRole("Employee");
      setEmpDept("Engineering");
      setEmpPosition("");
      setEmpSalary("");
    }
    setShowEmployeeModal(true);
  }, []);

  const handleSaveEmployee = useCallback(() => {
    if (!empName.trim() || !empEmail.trim() || !empPosition.trim()) return;
    if (editingEmployee) {
      setEmployees((prev) => prev.map((e) => e.id === editingEmployee.id ? { ...e, name: empName, email: empEmail, role: empRole, department: empDept, position: empPosition, salary: parseInt(empSalary) || 0 } : e));
    } else {
      const newEmp: Employee = {
        id: `EMP${String(employees.length + 1).padStart(3, "0")}`,
        name: empName, email: empEmail, role: empRole, department: empDept, position: empPosition,
        salary: parseInt(empSalary) || 0, joinDate: "2026-02-16", status: "Active", attendanceStatus: "Present",
        avatar: empName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2),
      };
      setEmployees((prev) => [...prev, newEmp]);
      setActivities((prev) => [{ id: `ACT${Date.now()}`, type: "hire", message: "New employee onboarded", timestamp: new Date().toISOString(), employeeName: empName, department: empDept }, ...prev]);
    }
    setShowEmployeeModal(false);
  }, [empName, empEmail, empRole, empDept, empPosition, empSalary, editingEmployee, employees.length]);

  const handleLeaveAction = useCallback((id: string, action: LeaveStatus) => {
    setLeaveRequests((prev) => prev.map((l) => l.id === id ? { ...l, status: action } : l));
    const leave = leaveRequests.find((l) => l.id === id);
    if (leave) {
      setActivities((prev) => [{ id: `ACT${Date.now()}`, type: "leave", message: `Leave request ${action.toLowerCase()}`, timestamp: new Date().toISOString(), employeeName: leave.employeeName, department: employees.find((e) => e.id === leave.employeeId)?.department || "Engineering" }, ...prev]);
    }
  }, [leaveRequests, employees]);

  const canManage = currentRole === "Admin" || currentRole === "HR";

  const departments: Department[] = ["Engineering", "Marketing", "Sales", "HR", "Finance", "Operations"];

  const metricCards = [
    { label: "Active Employees", value: totalEmployees, icon: "👥", change: "+2", trend: "up", color: "from-blue-500 to-blue-600" },
    { label: "On Leave Today", value: totalOnLeave, icon: "🏖️", change: "-1", trend: "down", color: "from-amber-500 to-orange-500" },
    { label: "Pending Leaves", value: pendingLeaves, icon: "⏳", change: "+3", trend: "up", color: "from-yellow-500 to-yellow-600" },
    { label: "Avg Attendance", value: `${avgAttendance.toFixed(1)}%`, icon: "📊", change: "+1.2%", trend: "up", color: "from-green-500 to-emerald-600" },
    { label: "Monthly Payroll", value: formatCurrency(totalPayroll), icon: "💰", change: "+5%", trend: "up", color: "from-purple-500 to-purple-600" },
    { label: "Open Positions", value: openPositions, icon: "📌", change: "-2", trend: "down", color: "from-rose-500 to-pink-600" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">Z</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">Zertain EMS</h1>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest">Employee Management</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Global Search */}
              <div className="relative hidden sm:block">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  type="text" placeholder="Search employees, activities..."
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                />
              </div>

              {/* Role Switcher */}
              <select
                value={currentRole} onChange={(e) => setCurrentRole(e.target.value as Role)}
                className="text-sm bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                <option value="Admin">Admin</option>
                <option value="HR">HR</option>
                <option value="Employee">Employee</option>
              </select>

              {/* User Avatar */}
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{currentRole[0]}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Dashboard & Analytics</h2>
            <p className="text-sm text-gray-500 mt-0.5">Welcome back! Here&#39;s your workforce overview for today.</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value as Department | "All")}
              className="text-sm bg-white border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {canManage && (
              <button onClick={() => handleOpenEmployeeModal()} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200">
                + Add Employee
              </button>
            )}
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          {metricCards.map((card) => (
            <div key={card.label} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{card.icon}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${card.trend === "up" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
                  {card.change}
                </span>
              </div>
              <p className="text-xl font-bold text-gray-900">{card.value}</p>
              <p className="text-[11px] text-gray-500 mt-0.5">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
          {(["overview", "employees", "leaves", "departments"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-lg capitalize transition-all ${activeTab === tab ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              {tab}
            </button>
          ))}
        </div>

        {/* ==================== OVERVIEW TAB ==================== */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Department Headcount */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="text-sm font-bold text-gray-900 mb-4">Department Headcount</h3>
                <BarChart
                  data={MOCK_DEPARTMENT_STATS.map((d) => ({ name: d.department, value: d.headcount }))}
                  maxValue={Math.max(...MOCK_DEPARTMENT_STATS.map((d) => d.headcount))}
                  barColor="bg-blue-500"
                  label="Employees per department"
                />
              </div>

              {/* Hiring Trends */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="text-sm font-bold text-gray-900 mb-2">Hiring vs Terminations</h3>
                <div className="flex gap-4 mb-3">
                  <span className="flex items-center gap-1 text-xs text-gray-500"><span className="w-2.5 h-2.5 rounded bg-green-400" /> Hires</span>
                  <span className="flex items-center gap-1 text-xs text-gray-500"><span className="w-2.5 h-2.5 rounded bg-red-400" /> Terminations</span>
                </div>
                <MiniBarGroup data={MOCK_MONTHLY_TRENDS} />
              </div>

              {/* Attendance Gauge + Role Distribution */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col items-center gap-6">
                <AttendanceGauge rate={parseFloat(avgAttendance.toFixed(1))} />
                <DonutChart segments={[
                  { label: "Admin", value: employees.filter((e) => e.role === "Admin").length, color: "#3b82f6" },
                  { label: "HR", value: employees.filter((e) => e.role === "HR").length, color: "#8b5cf6" },
                  { label: "Employee", value: employees.filter((e) => e.role === "Employee").length, color: "#10b981" },
                ]} />
              </div>
            </div>

            {/* Quick Actions + Activity Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="text-sm font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  {QUICK_ACTIONS.map((action) => (
                    <button key={action.id}
                      onClick={() => {
                        if (action.id === "QA001" && canManage) handleOpenEmployeeModal();
                        if (action.id === "QA002" && canManage) setActiveTab("leaves");
                        if (action.id === "QA005" && canManage) handleOpenAnnouncementModal();
                      }}
                      className="flex flex-col items-center p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all group cursor-pointer">
                      <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">{action.icon}</span>
                      <span className="text-xs font-semibold text-gray-800">{action.label}</span>
                      <span className="text-[10px] text-gray-400 mt-0.5 text-center">{action.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity Feed */}
              <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-900">Recent Activity</h3>
                  <select value={activityTypeFilter} onChange={(e) => setActivityTypeFilter(e.target.value as ActivityType | "all")}
                    className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none">
                    <option value="all">All Types</option>
                    <option value="hire">Hires</option>
                    <option value="leave">Leaves</option>
                    <option value="promotion">Promotions</option>
                    <option value="attendance">Attendance</option>
                    <option value="termination">Terminations</option>
                    <option value="department_change">Transfers</option>
                  </select>
                </div>
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {filteredActivities.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No matching activities found.</p>}
                  {filteredActivities.map((act) => (
                    <div key={act.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                      <span className="text-lg mt-0.5">{getActivityIcon(act.type)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800"><span className="font-semibold">{act.employeeName}</span> — {act.message}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{act.department} · {formatTimestamp(act.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Announcements + Attendance Trends */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Announcements */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-900">Announcements</h3>
                  {canManage && (
                    <button onClick={() => handleOpenAnnouncementModal()} className="text-xs text-blue-600 hover:text-blue-700 font-medium">+ New</button>
                  )}
                </div>
                <div className="space-y-3">
                  {announcements.map((ann) => (
                    <div key={ann.id} className="p-3 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${getStatusColor(ann.priority)}`}>{ann.priority}</span>
                            <h4 className="text-sm font-semibold text-gray-800">{ann.title}</h4>
                          </div>
                          <p className="text-xs text-gray-500">{ann.content}</p>
                          <p className="text-[10px] text-gray-400 mt-1">By {ann.createdBy} · {formatDate(ann.createdAt)}</p>
                        </div>
                        {canManage && (
                          <div className="flex gap-1 shrink-0">
                            <button onClick={() => handleOpenAnnouncementModal(ann)} className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            </button>
                            <button onClick={() => handleDeleteAnnouncement(ann.id)} className="p-1 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance Trend + Leave Breakdown */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="text-sm font-bold text-gray-900 mb-4">Attendance Trend (6 Months)</h3>
                <div className="flex items-center gap-6 mb-6">
                  <SparkLine values={MOCK_MONTHLY_TRENDS.map((t) => t.attendanceRate)} color="#22c55e" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{MOCK_MONTHLY_TRENDS[MOCK_MONTHLY_TRENDS.length - 1].attendanceRate}%</p>
                    <p className="text-xs text-gray-500">Current Month</p>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-gray-900 mb-3">Leave Requests Breakdown</h3>
                <BarChart
                  data={MOCK_MONTHLY_TRENDS.map((t) => ({ name: t.month, value: t.leaveRequests }))}
                  maxValue={Math.max(...MOCK_MONTHLY_TRENDS.map((t) => t.leaveRequests))}
                  barColor="bg-amber-400"
                  label="Monthly leave requests"
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== EMPLOYEES TAB ==================== */}
        {activeTab === "employees" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Employee Directory ({filteredEmployees.length})</h3>
              {/* Mobile search */}
              <div className="sm:hidden relative">
                <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-3 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg w-40 focus:outline-none" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80">
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Employee</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Department</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Position</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Attendance</th>
                    {canManage && <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Salary</th>}
                    {canManage && <th className="text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredEmployees.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">No employees match your search criteria.</td></tr>
                  )}
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                            <span className="text-white text-xs font-bold">{emp.avatar}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{emp.name}</p>
                            <p className="text-xs text-gray-400">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-600">{emp.department}</td>
                      <td className="px-5 py-3 text-sm text-gray-600">{emp.position}</td>
                      <td className="px-5 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(emp.status)}`}>{emp.status}</span></td>
                      <td className="px-5 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(emp.attendanceStatus)}`}>{emp.attendanceStatus}</span></td>
                      {canManage && <td className="px-5 py-3 text-sm text-gray-600 font-medium">{formatCurrency(emp.salary)}</td>}
                      {canManage && (
                        <td className="px-5 py-3 text-right">
                          <button onClick={() => handleOpenEmployeeModal(emp)} className="p-1.5 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== LEAVES TAB ==================== */}
        {activeTab === "leaves" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Leave Requests ({filteredLeaves.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80">
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Employee</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Type</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Dates</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Reason</th>
                    <th className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                    {canManage && <th className="text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredLeaves.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">No leave requests found.</td></tr>
                  )}
                  {filteredLeaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3 text-sm font-medium text-gray-800">{leave.employeeName}</td>
                      <td className="px-5 py-3 text-sm text-gray-600">{leave.type}</td>
                      <td className="px-5 py-3 text-sm text-gray-600">{formatDate(leave.startDate)} — {formatDate(leave.endDate)}</td>
                      <td className="px-5 py-3 text-sm text-gray-500 max-w-[200px] truncate">{leave.reason}</td>
                      <td className="px-5 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(leave.status)}`}>{leave.status}</span></td>
                      {canManage && (
                        <td className="px-5 py-3 text-right">
                          {leave.status === "Pending" ? (
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => handleLeaveAction(leave.id, "Approved")} className="px-2.5 py-1 text-xs font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">Approve</button>
                              <button onClick={() => handleLeaveAction(leave.id, "Rejected")} className="px-2.5 py-1 text-xs font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">Reject</button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== DEPARTMENTS TAB ==================== */}
        {activeTab === "departments" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MOCK_DEPARTMENT_STATS.map((dept) => (
              <div key={dept.department} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-900">{dept.department}</h3>
                  <span className="text-xs text-gray-400">Dept. Overview</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{dept.headcount}</p>
                    <p className="text-[11px] text-gray-500">Headcount</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{dept.attendanceRate}%</p>
                    <p className="text-[11px] text-gray-500">Attendance</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(dept.avgSalary)}</p>
                    <p className="text-[11px] text-gray-500">Avg. Salary</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">{dept.openPositions}</p>
                    <p className="text-[11px] text-gray-500">Open Positions</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Attendance</span>
                    <span className="font-medium text-gray-700">{dept.attendanceRate}%</span>
                  </div>
                  <div className="mt-1.5 w-full bg-gray-100 rounded-full h-2">
                    <div className={`h-full rounded-full transition-all duration-700 ${dept.attendanceRate >= 95 ? "bg-green-500" : dept.attendanceRate >= 90 ? "bg-yellow-500" : "bg-red-500"}`}
                      style={{ width: `${dept.attendanceRate}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ==================== ANNOUNCEMENT MODAL ==================== */}
      <Modal isOpen={showAnnouncementModal} onClose={() => setShowAnnouncementModal(false)} title={editingAnnouncement ? "Edit Announcement" : "New Announcement"}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input type="text" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement title"
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Write your announcement..." rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select value={annPriority} onChange={(e) => setAnnPriority(e.target.value as "High" | "Medium" | "Low")}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setShowAnnouncementModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">Cancel</button>
            <button onClick={handleSaveAnnouncement} disabled={!annTitle.trim() || !annContent.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {editingAnnouncement ? "Save Changes" : "Publish"}
            </button>
          </div>
        </div>
      </Modal>

      {/* ==================== EMPLOYEE MODAL ==================== */}
      <Modal isOpen={showEmployeeModal} onClose={() => setShowEmployeeModal(false)} title={editingEmployee ? "Edit Employee" : "Add New Employee"}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="John Doe"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} placeholder="john@zertain.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select value={empRole} onChange={(e) => setEmpRole(e.target.value as Role)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                <option value="Admin">Admin</option>
                <option value="HR">HR</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select value={empDept} onChange={(e) => setEmpDept(e.target.value as Department)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
              <input type="text" value={empPosition} onChange={(e) => setEmpPosition(e.target.value)} placeholder="Software Engineer"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Salary (INR)</label>
              <input type="number" value={empSalary} onChange={(e) => setEmpSalary(e.target.value)} placeholder="80000"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setShowEmployeeModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">Cancel</button>
            <button onClick={handleSaveEmployee} disabled={!empName.trim() || !empEmail.trim() || !empPosition.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {editingEmployee ? "Save Changes" : "Add Employee"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
