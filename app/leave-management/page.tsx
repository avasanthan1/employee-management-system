"use client";

import { useState, useMemo, useCallback } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

type LeaveType = "Annual" | "Sick" | "Personal" | "Maternity" | "Paternity" | "Unpaid";
type LeaveStatus = "Pending" | "Approved" | "Rejected";
type UserRole = "Admin" | "HR" | "Employee";
type ViewMode = "table" | "calendar";

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedOn: string;
  approvedBy?: string;
  comments?: string;
}

interface LeaveBalance {
  type: LeaveType;
  total: number;
  used: number;
  pending: number;
  available: number;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  leaves: LeaveRequest[];
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: "LR-001",
    employeeId: "EMP-001",
    employeeName: "Arjun Mehta",
    department: "Engineering",
    leaveType: "Annual",
    startDate: "2026-02-20",
    endDate: "2026-02-24",
    days: 3,
    reason: "Family vacation to Goa",
    status: "Pending",
    appliedOn: "2026-02-14",
  },
  {
    id: "LR-002",
    employeeId: "EMP-002",
    employeeName: "Priya Sharma",
    department: "Design",
    leaveType: "Sick",
    startDate: "2026-02-10",
    endDate: "2026-02-11",
    days: 2,
    reason: "Flu and fever",
    status: "Approved",
    appliedOn: "2026-02-10",
    approvedBy: "Nisha Patel",
    comments: "Get well soon. Approved.",
  },
  {
    id: "LR-003",
    employeeId: "EMP-003",
    employeeName: "Rahul Verma",
    department: "Marketing",
    leaveType: "Personal",
    startDate: "2026-02-17",
    endDate: "2026-02-17",
    days: 1,
    reason: "Bank and personal errands",
    status: "Pending",
    appliedOn: "2026-02-13",
  },
  {
    id: "LR-004",
    employeeId: "EMP-004",
    employeeName: "Sneha Iyer",
    department: "Engineering",
    leaveType: "Maternity",
    startDate: "2026-03-01",
    endDate: "2026-05-29",
    days: 90,
    reason: "Maternity leave as per policy",
    status: "Approved",
    appliedOn: "2026-01-15",
    approvedBy: "Nisha Patel",
    comments: "Congratulations! Approved as per company maternity policy.",
  },
  {
    id: "LR-005",
    employeeId: "EMP-005",
    employeeName: "Karthik Nair",
    department: "Sales",
    leaveType: "Annual",
    startDate: "2026-02-05",
    endDate: "2026-02-06",
    days: 2,
    reason: "Attending a friend's wedding",
    status: "Rejected",
    appliedOn: "2026-02-01",
    approvedBy: "Nisha Patel",
    comments: "Critical sales period. Please reschedule.",
  },
  {
    id: "LR-006",
    employeeId: "EMP-006",
    employeeName: "Divya Reddy",
    department: "HR",
    leaveType: "Sick",
    startDate: "2026-02-12",
    endDate: "2026-02-13",
    days: 2,
    reason: "Dental surgery recovery",
    status: "Approved",
    appliedOn: "2026-02-08",
    approvedBy: "Nisha Patel",
  },
  {
    id: "LR-007",
    employeeId: "EMP-001",
    employeeName: "Arjun Mehta",
    department: "Engineering",
    leaveType: "Sick",
    startDate: "2026-01-20",
    endDate: "2026-01-21",
    days: 2,
    reason: "Migraine",
    status: "Approved",
    appliedOn: "2026-01-20",
    approvedBy: "Nisha Patel",
  },
];

const INITIAL_BALANCES: LeaveBalance[] = [
  { type: "Annual", total: 20, used: 5, pending: 3, available: 12 },
  { type: "Sick", total: 12, used: 4, pending: 0, available: 8 },
  { type: "Personal", total: 5, used: 1, pending: 1, available: 3 },
  { type: "Maternity", total: 90, used: 0, pending: 0, available: 90 },
  { type: "Paternity", total: 15, used: 0, pending: 0, available: 15 },
  { type: "Unpaid", total: 365, used: 0, pending: 0, available: 365 },
];

const LEAVE_TYPES: LeaveType[] = ["Annual", "Sick", "Personal", "Maternity", "Paternity", "Unpaid"];
const STATUS_OPTIONS: LeaveStatus[] = ["Pending", "Approved", "Rejected"];
const DEPARTMENTS = ["All", "Engineering", "Design", "Marketing", "Sales", "HR"];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function calcBusinessDays(start: string, end: string): number {
  const s = new Date(start + "T00:00:00");
  const e = new Date(end + "T00:00:00");
  let count = 0;
  const cur = new Date(s);
  while (cur <= e) {
    const dow = cur.getDay();
    if (dow !== 0 && dow !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return Math.max(count, 1);
}

function generateId(leaves: LeaveRequest[]): string {
  const nums = leaves.map((l) => parseInt(l.id.split("-")[1]));
  return `LR-${String(Math.max(...nums, 0) + 1).padStart(3, "0")}`;
}

function getCalendarDays(year: number, month: number, leaves: LeaveRequest[]): CalendarDay[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay();
  const days: CalendarDay[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // previous month padding
  for (let i = startDow - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push({ date: d, isCurrentMonth: false, isToday: false, leaves: [] });
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const dayLeaves = leaves.filter((l) => {
      return dateStr >= l.startDate && dateStr <= l.endDate && l.status !== "Rejected";
    });
    days.push({
      date,
      isCurrentMonth: true,
      isToday: date.getTime() === today.getTime(),
      leaves: dayLeaves,
    });
  }

  // next month padding to fill 6 rows
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, month + 1, i);
    days.push({ date: d, isCurrentMonth: false, isToday: false, leaves: [] });
  }

  return days;
}

// ─── Status & Leave Type Color Helpers ───────────────────────────────────────

function statusColor(status: LeaveStatus) {
  switch (status) {
    case "Pending":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Approved":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Rejected":
      return "bg-red-100 text-red-800 border-red-200";
  }
}

function leaveTypeColor(type: LeaveType) {
  const map: Record<LeaveType, string> = {
    Annual: "bg-blue-100 text-blue-700",
    Sick: "bg-orange-100 text-orange-700",
    Personal: "bg-purple-100 text-purple-700",
    Maternity: "bg-pink-100 text-pink-700",
    Paternity: "bg-teal-100 text-teal-700",
    Unpaid: "bg-gray-100 text-gray-700",
  };
  return map[type];
}

function calendarLeaveColor(status: LeaveStatus) {
  return status === "Approved" ? "bg-emerald-200 text-emerald-900" : "bg-amber-200 text-amber-900";
}

// ─── Icons (inline SVG) ──────────────────────────────────────────────────────

const Icons = {
  search: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  plus: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  calendar: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  table: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  ),
  close: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  check: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  x: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  edit: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
  eye: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
  chevronLeft: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  ),
  chevronRight: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  ),
};

// ─── Page Component ──────────────────────────────────────────────────────────

export default function LeaveManagementPage() {
  // State
  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [balances] = useState<LeaveBalance[]>(INITIAL_BALANCES);
  const [currentRole, setCurrentRole] = useState<UserRole>("HR");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | "All">("All");
  const [typeFilter, setTypeFilter] = useState<LeaveType | "All">("All");
  const [deptFilter, setDeptFilter] = useState("All");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit" | "view">("add");
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);

  // Approval modal state
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState<"Approved" | "Rejected">("Approved");
  const [approvalComment, setApprovalComment] = useState("");
  const [approvalTarget, setApprovalTarget] = useState<LeaveRequest | null>(null);

  // Form state
  const [form, setForm] = useState({
    employeeName: "",
    department: "Engineering",
    leaveType: "Annual" as LeaveType,
    startDate: "",
    endDate: "",
    reason: "",
  });

  // Calendar state
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 1, 1)); // Feb 2026

  // ─── Filtered leaves ───────────────────────────────────────────────────────

  const filteredLeaves = useMemo(() => {
    return leaves.filter((l) => {
      const matchesSearch =
        searchQuery === "" ||
        l.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.reason.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "All" || l.status === statusFilter;
      const matchesType = typeFilter === "All" || l.leaveType === typeFilter;
      const matchesDept = deptFilter === "All" || l.department === deptFilter;
      return matchesSearch && matchesStatus && matchesType && matchesDept;
    });
  }, [leaves, searchQuery, statusFilter, typeFilter, deptFilter]);

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const resetForm = useCallback(() => {
    setForm({
      employeeName: "",
      department: "Engineering",
      leaveType: "Annual",
      startDate: "",
      endDate: "",
      reason: "",
    });
  }, []);

  const openAddModal = useCallback(() => {
    resetForm();
    setModalMode("add");
    setSelectedLeave(null);
    setShowModal(true);
  }, [resetForm]);

  const openEditModal = useCallback((leave: LeaveRequest) => {
    setForm({
      employeeName: leave.employeeName,
      department: leave.department,
      leaveType: leave.leaveType,
      startDate: leave.startDate,
      endDate: leave.endDate,
      reason: leave.reason,
    });
    setModalMode("edit");
    setSelectedLeave(leave);
    setShowModal(true);
  }, []);

  const openViewModal = useCallback((leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setModalMode("view");
    setShowModal(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!form.employeeName || !form.startDate || !form.endDate || !form.reason) return;
    const days = calcBusinessDays(form.startDate, form.endDate);
    if (modalMode === "add") {
      const newLeave: LeaveRequest = {
        id: generateId(leaves),
        employeeId: `EMP-${String(Math.floor(Math.random() * 900) + 100)}`,
        employeeName: form.employeeName,
        department: form.department,
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        days,
        reason: form.reason,
        status: "Pending",
        appliedOn: new Date().toISOString().split("T")[0],
      };
      setLeaves((prev) => [newLeave, ...prev]);
    } else if (modalMode === "edit" && selectedLeave) {
      setLeaves((prev) =>
        prev.map((l) =>
          l.id === selectedLeave.id
            ? {
                ...l,
                employeeName: form.employeeName,
                department: form.department,
                leaveType: form.leaveType,
                startDate: form.startDate,
                endDate: form.endDate,
                days,
                reason: form.reason,
              }
            : l
        )
      );
    }
    setShowModal(false);
  }, [form, modalMode, leaves, selectedLeave]);

  const openApproval = useCallback((leave: LeaveRequest, action: "Approved" | "Rejected") => {
    setApprovalTarget(leave);
    setApprovalAction(action);
    setApprovalComment("");
    setShowApprovalModal(true);
  }, []);

  const confirmApproval = useCallback(() => {
    if (!approvalTarget) return;
    setLeaves((prev) =>
      prev.map((l) =>
        l.id === approvalTarget.id
          ? {
              ...l,
              status: approvalAction,
              approvedBy: "Nisha Patel",
              comments: approvalComment || undefined,
            }
          : l
      )
    );
    setShowApprovalModal(false);
  }, [approvalTarget, approvalAction, approvalComment]);

  // Calendar nav
  const prevMonth = () => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1));
  const nextMonth = () => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1));

  const calendarDays = useMemo(
    () => getCalendarDays(calendarDate.getFullYear(), calendarDate.getMonth(), leaves),
    [calendarDate, leaves]
  );

  const canManage = currentRole === "Admin" || currentRole === "HR";

  // Summary stats
  const stats = useMemo(() => {
    const pending = leaves.filter((l) => l.status === "Pending").length;
    const approved = leaves.filter((l) => l.status === "Approved").length;
    const rejected = leaves.filter((l) => l.status === "Rejected").length;
    return { total: leaves.length, pending, approved, rejected };
  }, [leaves]);

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
              <p className="text-sm text-gray-500 mt-1">Manage leave requests, approvals, and balances</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Role switcher */}
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                {(["Admin", "HR", "Employee"] as UserRole[]).map((role) => (
                  <button
                    key={role}
                    onClick={() => setCurrentRole(role)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                      currentRole === role
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                {Icons.plus}
                New Request
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Requests", value: stats.total, color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
            { label: "Pending", value: stats.pending, color: "bg-amber-50 text-amber-700 border-amber-200" },
            { label: "Approved", value: stats.approved, color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
            { label: "Rejected", value: stats.rejected, color: "bg-red-50 text-red-700 border-red-200" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl border p-4 ${s.color}`}>
              <p className="text-sm font-medium opacity-80">{s.label}</p>
              <p className="text-3xl font-bold mt-1">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Leave Balances */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Leave Balances</h2>
          </div>
          <div className="p-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {balances.map((b) => {
              const usedPct = b.total > 0 ? ((b.used + b.pending) / b.total) * 100 : 0;
              return (
                <div key={b.type} className="text-center">
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2 ${leaveTypeColor(b.type)}`}>
                    {b.type}
                  </div>
                  <div className="relative w-full bg-gray-100 rounded-full h-2 mb-2">
                    <div
                      className="absolute top-0 left-0 h-2 rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${Math.min(usedPct, 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-500">
                    <span className="font-semibold text-gray-900">{b.available}</span> / {b.total} available
                  </div>
                  {b.pending > 0 && (
                    <div className="text-xs text-amber-600 mt-0.5">{b.pending} pending</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Filters & View Toggle */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                {Icons.search}
              </div>
              <input
                type="text"
                placeholder="Search by name, ID, or reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as LeaveStatus | "All")}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as LeaveType | "All")}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Types</option>
                {LEAVE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d === "All" ? "All Departments" : d}</option>
                ))}
              </select>

              {/* View toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1 ml-auto">
                <button
                  onClick={() => setViewMode("table")}
                  className={`p-2 rounded-md transition-all ${viewMode === "table" ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
                  title="Table view"
                >
                  {Icons.table}
                </button>
                <button
                  onClick={() => setViewMode("calendar")}
                  className={`p-2 rounded-md transition-all ${viewMode === "calendar" ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
                  title="Calendar view"
                >
                  {Icons.calendar}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Table View */}
        {viewMode === "table" && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Duration</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Days</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Applied</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredLeaves.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-gray-400">
                        No leave requests found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredLeaves.map((leave) => (
                      <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3.5 text-sm font-mono text-gray-600">{leave.id}</td>
                        <td className="px-5 py-3.5">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{leave.employeeName}</div>
                            <div className="text-xs text-gray-500">{leave.department}</div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${leaveTypeColor(leave.leaveType)}`}>
                            {leave.leaveType}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-600">
                          <div>{formatDate(leave.startDate)}</div>
                          {leave.startDate !== leave.endDate && (
                            <div className="text-xs text-gray-400">to {formatDate(leave.endDate)}</div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-sm font-medium text-gray-900">{leave.days}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColor(leave.status)}`}>
                            {leave.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(leave.appliedOn)}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openViewModal(leave)}
                              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                              title="View details"
                            >
                              {Icons.eye}
                            </button>
                            {leave.status === "Pending" && (
                              <>
                                <button
                                  onClick={() => openEditModal(leave)}
                                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                  title="Edit"
                                >
                                  {Icons.edit}
                                </button>
                                {canManage && (
                                  <>
                                    <button
                                      onClick={() => openApproval(leave, "Approved")}
                                      className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                                      title="Approve"
                                    >
                                      {Icons.check}
                                    </button>
                                    <button
                                      onClick={() => openApproval(leave, "Rejected")}
                                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                      title="Reject"
                                    >
                                      {Icons.x}
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-gray-100 text-sm text-gray-500">
              Showing {filteredLeaves.length} of {leaves.length} requests
            </div>
          </div>
        )}

        {/* Calendar View */}
        {viewMode === "calendar" && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                {Icons.chevronLeft}
              </button>
              <h3 className="text-lg font-semibold text-gray-900">
                {calendarDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
              </h3>
              <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                {Icons.chevronRight}
              </button>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-7 mb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-gray-500 py-2">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden">
                {calendarDays.map((day, idx) => (
                  <div
                    key={idx}
                    className={`min-h-[80px] p-1.5 bg-white ${
                      !day.isCurrentMonth ? "bg-gray-50" : ""
                    } ${day.isToday ? "ring-2 ring-inset ring-indigo-500" : ""}`}
                  >
                    <div
                      className={`text-xs font-medium mb-1 ${
                        day.isCurrentMonth ? "text-gray-900" : "text-gray-300"
                      } ${day.isToday ? "text-indigo-600" : ""}`}
                    >
                      {day.date.getDate()}
                    </div>
                    <div className="space-y-0.5">
                      {day.leaves.slice(0, 2).map((l) => (
                        <div
                          key={l.id}
                          onClick={() => openViewModal(l)}
                          className={`text-[10px] leading-tight px-1 py-0.5 rounded truncate cursor-pointer hover:opacity-80 ${calendarLeaveColor(l.status)}`}
                          title={`${l.employeeName} - ${l.leaveType}`}
                        >
                          {l.employeeName.split(" ")[0]}
                        </div>
                      ))}
                      {day.leaves.length > 2 && (
                        <div className="text-[10px] text-gray-400 px-1">+{day.leaves.length - 2} more</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-200" /> Approved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-200" /> Pending
              </span>
            </div>
          </div>
        )}
      </main>

      {/* Add/Edit/View Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">
                {modalMode === "add" ? "New Leave Request" : modalMode === "edit" ? "Edit Leave Request" : "Leave Request Details"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-600"
              >
                {Icons.close}
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {modalMode === "view" && selectedLeave ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Request ID</label>
                      <p className="text-sm font-mono text-gray-900 mt-0.5">{selectedLeave.id}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Status</label>
                      <p className="mt-0.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColor(selectedLeave.status)}`}>
                          {selectedLeave.status}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Employee</label>
                      <p className="text-sm text-gray-900 mt-0.5">{selectedLeave.employeeName}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Department</label>
                      <p className="text-sm text-gray-900 mt-0.5">{selectedLeave.department}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Leave Type</label>
                      <p className="mt-0.5">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${leaveTypeColor(selectedLeave.leaveType)}`}>
                          {selectedLeave.leaveType}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Days</label>
                      <p className="text-sm font-semibold text-gray-900 mt-0.5">{selectedLeave.days} day(s)</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Start Date</label>
                      <p className="text-sm text-gray-900 mt-0.5">{formatDate(selectedLeave.startDate)}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">End Date</label>
                      <p className="text-sm text-gray-900 mt-0.5">{formatDate(selectedLeave.endDate)}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Applied On</label>
                      <p className="text-sm text-gray-900 mt-0.5">{formatDate(selectedLeave.appliedOn)}</p>
                    </div>
                    {selectedLeave.approvedBy && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase">Reviewed By</label>
                        <p className="text-sm text-gray-900 mt-0.5">{selectedLeave.approvedBy}</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 uppercase">Reason</label>
                    <p className="text-sm text-gray-900 mt-0.5 bg-gray-50 rounded-lg p-3">{selectedLeave.reason}</p>
                  </div>
                  {selectedLeave.comments && (
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Comments</label>
                      <p className="text-sm text-gray-900 mt-0.5 bg-gray-50 rounded-lg p-3">{selectedLeave.comments}</p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Employee Name *</label>
                    <input
                      type="text"
                      value={form.employeeName}
                      onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
                      placeholder="Enter employee name"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                      <select
                        value={form.department}
                        onChange={(e) => setForm({ ...form, department: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {DEPARTMENTS.filter((d) => d !== "All").map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                      <select
                        value={form.leaveType}
                        onChange={(e) => setForm({ ...form, leaveType: e.target.value as LeaveType })}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {LEAVE_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                      <input
                        type="date"
                        value={form.startDate}
                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                      <input
                        type="date"
                        value={form.endDate}
                        onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                        min={form.startDate}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  {form.startDate && form.endDate && form.endDate >= form.startDate && (
                    <div className="text-sm text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                      Business days: <span className="font-semibold">{calcBusinessDays(form.startDate, form.endDate)}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
                    <textarea
                      value={form.reason}
                      onChange={(e) => setForm({ ...form, reason: e.target.value })}
                      rows={3}
                      placeholder="Describe the reason for your leave..."
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {modalMode === "view" ? "Close" : "Cancel"}
              </button>
              {modalMode !== "view" && (
                <button
                  onClick={handleSave}
                  disabled={!form.employeeName || !form.startDate || !form.endDate || !form.reason}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {modalMode === "add" ? "Submit Request" : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Approval/Rejection Modal */}
      {showApprovalModal && approvalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowApprovalModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">
                {approvalAction === "Approved" ? "Approve" : "Reject"} Leave Request
              </h3>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="bg-gray-50 rounded-lg p-3 text-sm">
                <p className="font-medium text-gray-900">{approvalTarget.employeeName}</p>
                <p className="text-gray-600">
                  {approvalTarget.leaveType} &middot; {approvalTarget.days} day(s) &middot;{" "}
                  {formatDate(approvalTarget.startDate)}
                  {approvalTarget.startDate !== approvalTarget.endDate && ` – ${formatDate(approvalTarget.endDate)}`}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Comments (optional)</label>
                <textarea
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  rows={3}
                  placeholder={approvalAction === "Approved" ? "Any notes for the employee..." : "Reason for rejection..."}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmApproval}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                  approvalAction === "Approved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {approvalAction === "Approved" ? "Approve" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
