"use client";

import { useState, useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
type AttendanceStatus = "present" | "absent" | "late" | "half-day" | "on-leave";
type UserRole = "admin" | "hr" | "employee";
type ViewMode = "dashboard" | "daily" | "reports";
type TimePeriod = "weekly" | "monthly";

interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  avatar: string;
}

interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  workHours: number | null;
  notes: string;
}

interface AttendanceFormData {
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
  notes: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const EMPLOYEES: Employee[] = [
  { id: "E001", name: "Arun Kumar", email: "arun@zertain.com", department: "Engineering", designation: "Senior Developer", avatar: "AK" },
  { id: "E002", name: "Priya Sharma", email: "priya@zertain.com", department: "Design", designation: "UI/UX Lead", avatar: "PS" },
  { id: "E003", name: "Rajesh Patel", email: "rajesh@zertain.com", department: "Engineering", designation: "Backend Developer", avatar: "RP" },
  { id: "E004", name: "Sneha Reddy", email: "sneha@zertain.com", department: "HR", designation: "HR Manager", avatar: "SR" },
  { id: "E005", name: "Vikram Singh", email: "vikram@zertain.com", department: "Marketing", designation: "Marketing Head", avatar: "VS" },
  { id: "E006", name: "Deepa Nair", email: "deepa@zertain.com", department: "Engineering", designation: "QA Engineer", avatar: "DN" },
  { id: "E007", name: "Mohammed Farhan", email: "farhan@zertain.com", department: "Finance", designation: "Financial Analyst", avatar: "MF" },
  { id: "E008", name: "Kavitha Rajan", email: "kavitha@zertain.com", department: "Design", designation: "Graphic Designer", avatar: "KR" },
];

function generateDatesForMonth(year: number, month: number): string[] {
  const dates: string[] = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    if (date.getDay() !== 0 && date.getDay() !== 6) {
      dates.push(date.toISOString().split("T")[0]);
    }
  }
  return dates;
}

function generateMockAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const statuses: AttendanceStatus[] = ["present", "present", "present", "present", "late", "absent", "half-day", "on-leave"];
  const today = new Date();
  const dates = generateDatesForMonth(today.getFullYear(), today.getMonth());
  const todayStr = today.toISOString().split("T")[0];

  let counter = 0;
  EMPLOYEES.forEach((emp) => {
    dates.forEach((date) => {
      if (date > todayStr) return;
      counter++;
      const status = statuses[counter % statuses.length];
      let checkIn: string | null = null;
      let checkOut: string | null = null;
      let workHours: number | null = null;

      if (status === "present") {
        checkIn = "09:00";
        checkOut = "18:00";
        workHours = 9;
      } else if (status === "late") {
        checkIn = "10:30";
        checkOut = "18:30";
        workHours = 8;
      } else if (status === "half-day") {
        checkIn = "09:00";
        checkOut = "13:00";
        workHours = 4;
      }

      records.push({
        id: `ATT-${counter.toString().padStart(4, "0")}`,
        employeeId: emp.id,
        date,
        status,
        checkIn,
        checkOut,
        workHours,
        notes: status === "on-leave" ? "Approved leave" : status === "absent" ? "No information" : "",
      });
    });
  });
  return records;
}

const INITIAL_RECORDS = generateMockAttendance();

// ─── Utility Functions ────────────────────────────────────────────────────────
function getStatusColor(status: AttendanceStatus): string {
  switch (status) {
    case "present": return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "absent": return "bg-red-100 text-red-800 border-red-200";
    case "late": return "bg-amber-100 text-amber-800 border-amber-200";
    case "half-day": return "bg-blue-100 text-blue-800 border-blue-200";
    case "on-leave": return "bg-purple-100 text-purple-800 border-purple-200";
  }
}

function getStatusDot(status: AttendanceStatus): string {
  switch (status) {
    case "present": return "bg-emerald-500";
    case "absent": return "bg-red-500";
    case "late": return "bg-amber-500";
    case "half-day": return "bg-blue-500";
    case "on-leave": return "bg-purple-500";
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function capitalize(s: string): string {
  return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Main Page Component ──────────────────────────────────────────────────────
export default function AttendanceTrackingPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>(INITIAL_RECORDS);
  const [currentRole, setCurrentRole] = useState<UserRole>("admin");
  const [viewMode, setViewMode] = useState<ViewMode>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterStatus, setFilterStatus] = useState<AttendanceStatus | "all">("all");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("monthly");
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [formData, setFormData] = useState<AttendanceFormData>({
    employeeId: "",
    date: new Date().toISOString().split("T")[0],
    status: "present",
    checkIn: "09:00",
    checkOut: "18:00",
    notes: "",
  });

  const departments = useMemo(() => [...new Set(EMPLOYEES.map((e) => e.department))], []);

  const todayStr = new Date().toISOString().split("T")[0];

  // ─── Dashboard Stats ───────────────────────────────────────────────────────
  const todayRecords = useMemo(() => records.filter((r) => r.date === todayStr), [records, todayStr]);

  const dashboardStats = useMemo(() => {
    const total = EMPLOYEES.length;
    const present = todayRecords.filter((r) => r.status === "present").length;
    const absent = todayRecords.filter((r) => r.status === "absent").length;
    const late = todayRecords.filter((r) => r.status === "late").length;
    const halfDay = todayRecords.filter((r) => r.status === "half-day").length;
    const onLeave = todayRecords.filter((r) => r.status === "on-leave").length;
    const unmarked = total - todayRecords.length;
    const avgHours = todayRecords.reduce((sum, r) => sum + (r.workHours || 0), 0) / (todayRecords.filter((r) => r.workHours).length || 1);
    return { total, present, absent, late, halfDay, onLeave, unmarked, avgHours };
  }, [todayRecords]);

  // ─── Daily View Data ───────────────────────────────────────────────────────
  const dailyData = useMemo(() => {
    return EMPLOYEES.map((emp) => {
      const record = records.find((r) => r.employeeId === emp.id && r.date === selectedDate);
      return { employee: emp, record };
    }).filter((item) => {
      const matchesSearch = item.employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.employee.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = filterDepartment === "all" || item.employee.department === filterDepartment;
      const matchesStatus = filterStatus === "all" ||
        (item.record && item.record.status === filterStatus) ||
        (!item.record && filterStatus === "absent");
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [records, selectedDate, searchQuery, filterDepartment, filterStatus]);

  // ─── Reports Data ──────────────────────────────────────────────────────────
  const reportsData = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    if (timePeriod === "weekly") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    const startStr = startDate.toISOString().split("T")[0];

    return EMPLOYEES.map((emp) => {
      const empRecords = records.filter(
        (r) => r.employeeId === emp.id && r.date >= startStr && r.date <= todayStr
      );
      const totalDays = empRecords.length;
      const presentDays = empRecords.filter((r) => r.status === "present").length;
      const absentDays = empRecords.filter((r) => r.status === "absent").length;
      const lateDays = empRecords.filter((r) => r.status === "late").length;
      const halfDays = empRecords.filter((r) => r.status === "half-day").length;
      const leaveDays = empRecords.filter((r) => r.status === "on-leave").length;
      const totalHours = empRecords.reduce((sum, r) => sum + (r.workHours || 0), 0);
      const attendanceRate = totalDays > 0 ? ((presentDays + lateDays + halfDays) / totalDays) * 100 : 0;
      return { employee: emp, totalDays, presentDays, absentDays, lateDays, halfDays, leaveDays, totalHours, attendanceRate };
    }).filter((item) => {
      const matchesSearch = item.employee.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = filterDepartment === "all" || item.employee.department === filterDepartment;
      return matchesSearch && matchesDept;
    });
  }, [records, timePeriod, searchQuery, filterDepartment, todayStr]);

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const canEdit = currentRole === "admin" || currentRole === "hr";

  function openAddModal() {
    setEditingRecord(null);
    setFormData({
      employeeId: EMPLOYEES[0].id,
      date: selectedDate,
      status: "present",
      checkIn: "09:00",
      checkOut: "18:00",
      notes: "",
    });
    setShowModal(true);
  }

  function openEditModal(record: AttendanceRecord) {
    setEditingRecord(record);
    setFormData({
      employeeId: record.employeeId,
      date: record.date,
      status: record.status,
      checkIn: record.checkIn || "",
      checkOut: record.checkOut || "",
      notes: record.notes,
    });
    setShowModal(true);
  }

  function handleSave() {
    if (editingRecord) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === editingRecord.id
            ? {
                ...r,
                status: formData.status,
                checkIn: formData.checkIn || null,
                checkOut: formData.checkOut || null,
                workHours: computeWorkHours(formData.checkIn, formData.checkOut),
                notes: formData.notes,
              }
            : r
        )
      );
    } else {
      const existing = records.find(
        (r) => r.employeeId === formData.employeeId && r.date === formData.date
      );
      if (existing) {
        setRecords((prev) =>
          prev.map((r) =>
            r.id === existing.id
              ? {
                  ...r,
                  status: formData.status,
                  checkIn: formData.checkIn || null,
                  checkOut: formData.checkOut || null,
                  workHours: computeWorkHours(formData.checkIn, formData.checkOut),
                  notes: formData.notes,
                }
              : r
          )
        );
      } else {
        const newRecord: AttendanceRecord = {
          id: `ATT-${(records.length + 1).toString().padStart(4, "0")}`,
          employeeId: formData.employeeId,
          date: formData.date,
          status: formData.status,
          checkIn: formData.checkIn || null,
          checkOut: formData.checkOut || null,
          workHours: computeWorkHours(formData.checkIn, formData.checkOut),
          notes: formData.notes,
        };
        setRecords((prev) => [...prev, newRecord]);
      }
    }
    setShowModal(false);
  }

  function computeWorkHours(checkIn: string, checkOut: string): number | null {
    if (!checkIn || !checkOut) return null;
    const [inH, inM] = checkIn.split(":").map(Number);
    const [outH, outM] = checkOut.split(":").map(Number);
    return Math.max(0, Math.round((outH + outM / 60 - inH - inM / 60) * 10) / 10);
  }

  function quickMark(employeeId: string, status: AttendanceStatus) {
    const existing = records.find((r) => r.employeeId === employeeId && r.date === selectedDate);
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

    if (existing) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === existing.id
            ? { ...r, status, checkIn: status === "absent" || status === "on-leave" ? null : r.checkIn || timeStr, checkOut: r.checkOut, workHours: r.workHours }
            : r
        )
      );
    } else {
      setRecords((prev) => [
        ...prev,
        {
          id: `ATT-${(prev.length + 1).toString().padStart(4, "0")}`,
          employeeId,
          date: selectedDate,
          status,
          checkIn: status === "absent" || status === "on-leave" ? null : timeStr,
          checkOut: null,
          workHours: null,
          notes: "",
        },
      ]);
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Attendance Tracking</h1>
                <p className="text-xs text-gray-500">Zertain Employee Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-gray-500">Role:</label>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as UserRole)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                <option value="admin">Admin</option>
                <option value="hr">HR</option>
                <option value="employee">Employee</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
          {(["dashboard", "daily", "reports"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === mode
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {mode === "dashboard" ? "Dashboard" : mode === "daily" ? "Daily Attendance" : "Reports & Stats"}
            </button>
          ))}
        </div>

        {/* ═══════════════════ DASHBOARD VIEW ═══════════════════ */}
        {viewMode === "dashboard" && (
          <div className="space-y-6">
            {/* Today's Summary Cards */}
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Today&apos;s Overview &mdash; {formatDate(todayStr)}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {[
                  { label: "Total", value: dashboardStats.total, color: "bg-gray-100 text-gray-700", dot: "bg-gray-500" },
                  { label: "Present", value: dashboardStats.present, color: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
                  { label: "Absent", value: dashboardStats.absent, color: "bg-red-50 text-red-700", dot: "bg-red-500" },
                  { label: "Late", value: dashboardStats.late, color: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
                  { label: "Half Day", value: dashboardStats.halfDay, color: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
                  { label: "On Leave", value: dashboardStats.onLeave, color: "bg-purple-50 text-purple-700", dot: "bg-purple-500" },
                  { label: "Unmarked", value: dashboardStats.unmarked, color: "bg-orange-50 text-orange-700", dot: "bg-orange-500" },
                  { label: "Avg Hours", value: dashboardStats.avgHours.toFixed(1), color: "bg-indigo-50 text-indigo-700", dot: "bg-indigo-500" },
                ].map((stat) => (
                  <div key={stat.label} className={`${stat.color} rounded-xl p-4 border border-opacity-20`}>
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className={`w-2 h-2 rounded-full ${stat.dot}`} />
                      <span className="text-xs font-medium opacity-80">{stat.label}</span>
                    </div>
                    <span className="text-2xl font-bold">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Attendance Rate Bar */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Today&apos;s Attendance Distribution</h3>
              <div className="w-full h-8 rounded-full overflow-hidden flex bg-gray-100">
                {dashboardStats.total > 0 && (
                  <>
                    {dashboardStats.present > 0 && (
                      <div
                        className="bg-emerald-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                        style={{ width: `${(dashboardStats.present / dashboardStats.total) * 100}%` }}
                      >
                        {dashboardStats.present > 0 && `${dashboardStats.present}P`}
                      </div>
                    )}
                    {dashboardStats.late > 0 && (
                      <div
                        className="bg-amber-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                        style={{ width: `${(dashboardStats.late / dashboardStats.total) * 100}%` }}
                      >
                        {`${dashboardStats.late}L`}
                      </div>
                    )}
                    {dashboardStats.halfDay > 0 && (
                      <div
                        className="bg-blue-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                        style={{ width: `${(dashboardStats.halfDay / dashboardStats.total) * 100}%` }}
                      >
                        {`${dashboardStats.halfDay}H`}
                      </div>
                    )}
                    {dashboardStats.onLeave > 0 && (
                      <div
                        className="bg-purple-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                        style={{ width: `${(dashboardStats.onLeave / dashboardStats.total) * 100}%` }}
                      >
                        {`${dashboardStats.onLeave}OL`}
                      </div>
                    )}
                    {dashboardStats.absent > 0 && (
                      <div
                        className="bg-red-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                        style={{ width: `${(dashboardStats.absent / dashboardStats.total) * 100}%` }}
                      >
                        {`${dashboardStats.absent}A`}
                      </div>
                    )}
                    {dashboardStats.unmarked > 0 && (
                      <div
                        className="bg-gray-300 h-full flex items-center justify-center text-gray-600 text-xs font-medium transition-all"
                        style={{ width: `${(dashboardStats.unmarked / dashboardStats.total) * 100}%` }}
                      >
                        {`${dashboardStats.unmarked}U`}
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-4 mt-3">
                {[
                  { label: "Present", color: "bg-emerald-500" },
                  { label: "Late", color: "bg-amber-500" },
                  { label: "Half Day", color: "bg-blue-500" },
                  { label: "On Leave", color: "bg-purple-500" },
                  { label: "Absent", color: "bg-red-500" },
                  { label: "Unmarked", color: "bg-gray-300" },
                ].map((l) => (
                  <div key={l.label} className="flex items-center gap-1.5 text-xs text-gray-600">
                    <div className={`w-3 h-3 rounded ${l.color}`} />
                    {l.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Department-wise Summary */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Department-wise Attendance Today</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map((dept) => {
                  const deptEmps = EMPLOYEES.filter((e) => e.department === dept);
                  const deptRecords = todayRecords.filter((r) => deptEmps.some((e) => e.id === r.employeeId));
                  const present = deptRecords.filter((r) => r.status === "present" || r.status === "late" || r.status === "half-day").length;
                  const rate = deptEmps.length > 0 ? (present / deptEmps.length) * 100 : 0;
                  return (
                    <div key={dept} className="border border-gray-100 rounded-lg p-4 hover:border-indigo-200 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800 text-sm">{dept}</span>
                        <span className="text-xs text-gray-500">{present}/{deptEmps.length}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            rate >= 80 ? "bg-emerald-500" : rate >= 50 ? "bg-amber-500" : "bg-red-500"
                          }`}
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 mt-1 inline-block">{rate.toFixed(0)}% present</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Today&apos;s Employee Status</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {EMPLOYEES.map((emp) => {
                  const record = todayRecords.find((r) => r.employeeId === emp.id);
                  return (
                    <div key={emp.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {emp.avatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.department}</p>
                      </div>
                      <div className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${record ? getStatusDot(record.status) : "bg-gray-300"}`}
                        title={record ? capitalize(record.status) : "Unmarked"}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════ DAILY ATTENDANCE VIEW ═══════════════════ */}
        {viewMode === "daily" && (
          <div className="space-y-4">
            {/* Controls */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search by name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
                <select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="all">All Departments</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as AttendanceStatus | "all")}
                  className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="half-day">Half Day</option>
                  <option value="on-leave">On Leave</option>
                </select>
                {canEdit && (
                  <button
                    onClick={openAddModal}
                    className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Mark Attendance
                  </button>
                )}
              </div>
            </div>

            {/* Date Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                {formatDate(selectedDate)} &mdash; {dailyData.length} employees
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const d = new Date(selectedDate);
                    d.setDate(d.getDate() - 1);
                    setSelectedDate(d.toISOString().split("T")[0]);
                  }}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>
                <button
                  onClick={() => setSelectedDate(todayStr)}
                  className="px-3 py-1 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors text-xs font-medium text-gray-600"
                >
                  Today
                </button>
                <button
                  onClick={() => {
                    const d = new Date(selectedDate);
                    d.setDate(d.getDate() + 1);
                    if (d.toISOString().split("T")[0] <= todayStr) {
                      setSelectedDate(d.toISOString().split("T")[0]);
                    }
                  }}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Department</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Check In</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Check Out</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Hours</th>
                      {canEdit && (
                        <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {dailyData.map(({ employee, record }) => (
                      <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {employee.avatar}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{employee.name}</p>
                              <p className="text-xs text-gray-500">{employee.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-600">{employee.department}</td>
                        <td className="px-5 py-3">
                          {record ? (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(record.status)}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(record.status)}`} />
                              {capitalize(record.status)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-500 border-gray-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                              Unmarked
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-600">{record?.checkIn || "—"}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{record?.checkOut || "—"}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{record?.workHours ? `${record.workHours}h` : "—"}</td>
                        {canEdit && (
                          <td className="px-5 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {!record && (
                                <>
                                  <button
                                    onClick={() => quickMark(employee.id, "present")}
                                    title="Mark Present"
                                    className="p-1.5 rounded-md hover:bg-emerald-50 text-emerald-600 transition-colors"
                                  >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => quickMark(employee.id, "absent")}
                                    title="Mark Absent"
                                    className="p-1.5 rounded-md hover:bg-red-50 text-red-600 transition-colors"
                                  >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                  </button>
                                </>
                              )}
                              {record && (
                                <button
                                  onClick={() => openEditModal(record)}
                                  title="Edit"
                                  className="p-1.5 rounded-md hover:bg-indigo-50 text-indigo-600 transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                                  </svg>
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                    {dailyData.length === 0 && (
                      <tr>
                        <td colSpan={canEdit ? 7 : 6} className="px-5 py-12 text-center text-sm text-gray-500">
                          No records found matching your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════ REPORTS VIEW ═══════════════════ */}
        {viewMode === "reports" && (
          <div className="space-y-4">
            {/* Controls */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search employee..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="all">All Departments</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                  {(["weekly", "monthly"] as TimePeriod[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setTimePeriod(p)}
                      className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                        timePeriod === p ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {capitalize(p)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              {capitalize(timePeriod)} Summary &mdash; {reportsData.length} employees
            </h2>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {reportsData.map(({ employee, totalDays, presentDays, absentDays, lateDays, halfDays, leaveDays, totalHours, attendanceRate }) => (
                <div key={employee.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
                      {employee.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{employee.name}</p>
                      <p className="text-xs text-gray-500">{employee.department} &middot; {employee.designation}</p>
                    </div>
                    <div className={`text-lg font-bold ${
                      attendanceRate >= 80 ? "text-emerald-600" : attendanceRate >= 60 ? "text-amber-600" : "text-red-600"
                    }`}>
                      {attendanceRate.toFixed(0)}%
                    </div>
                  </div>

                  {/* Mini bar */}
                  <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-gray-100 mb-3">
                    {totalDays > 0 && (
                      <>
                        <div className="bg-emerald-500 h-full transition-all" style={{ width: `${(presentDays / totalDays) * 100}%` }} />
                        <div className="bg-amber-500 h-full transition-all" style={{ width: `${(lateDays / totalDays) * 100}%` }} />
                        <div className="bg-blue-500 h-full transition-all" style={{ width: `${(halfDays / totalDays) * 100}%` }} />
                        <div className="bg-purple-500 h-full transition-all" style={{ width: `${(leaveDays / totalDays) * 100}%` }} />
                        <div className="bg-red-500 h-full transition-all" style={{ width: `${(absentDays / totalDays) * 100}%` }} />
                      </>
                    )}
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: "Present", value: presentDays, color: "text-emerald-700 bg-emerald-50" },
                      { label: "Late", value: lateDays, color: "text-amber-700 bg-amber-50" },
                      { label: "Half Day", value: halfDays, color: "text-blue-700 bg-blue-50" },
                      { label: "On Leave", value: leaveDays, color: "text-purple-700 bg-purple-50" },
                      { label: "Absent", value: absentDays, color: "text-red-700 bg-red-50" },
                      { label: "Hours", value: totalHours, color: "text-indigo-700 bg-indigo-50" },
                    ].map((s) => (
                      <div key={s.label} className={`rounded-lg py-1.5 ${s.color}`}>
                        <div className="text-base font-bold">{s.value}</div>
                        <div className="text-[10px] font-medium opacity-80">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {reportsData.length === 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-sm text-gray-500">
                No employees match your filters.
              </div>
            )}

            {/* Detailed Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700">Detailed {capitalize(timePeriod)} Report</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Days</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-emerald-600 uppercase tracking-wide">Present</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-amber-600 uppercase tracking-wide">Late</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-blue-600 uppercase tracking-wide">Half Day</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-purple-600 uppercase tracking-wide">Leave</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-red-600 uppercase tracking-wide">Absent</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-indigo-600 uppercase tracking-wide">Hours</th>
                      <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportsData.map(({ employee, totalDays, presentDays, absentDays, lateDays, halfDays, leaveDays, totalHours, attendanceRate }) => (
                      <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-bold">
                              {employee.avatar}
                            </div>
                            <span className="text-sm font-medium text-gray-900">{employee.name}</span>
                          </div>
                        </td>
                        <td className="text-center px-3 py-3 text-sm text-gray-600">{totalDays}</td>
                        <td className="text-center px-3 py-3 text-sm font-medium text-emerald-700">{presentDays}</td>
                        <td className="text-center px-3 py-3 text-sm font-medium text-amber-700">{lateDays}</td>
                        <td className="text-center px-3 py-3 text-sm font-medium text-blue-700">{halfDays}</td>
                        <td className="text-center px-3 py-3 text-sm font-medium text-purple-700">{leaveDays}</td>
                        <td className="text-center px-3 py-3 text-sm font-medium text-red-700">{absentDays}</td>
                        <td className="text-center px-3 py-3 text-sm font-medium text-indigo-700">{totalHours}h</td>
                        <td className="text-center px-3 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                            attendanceRate >= 80
                              ? "bg-emerald-100 text-emerald-700"
                              : attendanceRate >= 60
                              ? "bg-amber-100 text-amber-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            {attendanceRate.toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════ MODAL ═══════════════════ */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingRecord ? "Edit Attendance" : "Mark Attendance"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded-md hover:bg-gray-100 transition-colors text-gray-500"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Employee Select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                {editingRecord ? (
                  <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                      {EMPLOYEES.find((e) => e.id === formData.employeeId)?.avatar}
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {EMPLOYEES.find((e) => e.id === formData.employeeId)?.name}
                    </span>
                  </div>
                ) : (
                  <select
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  >
                    {EMPLOYEES.map((emp) => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  disabled={!!editingRecord}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-gray-50"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {(["present", "absent", "late", "half-day", "on-leave"] as AttendanceStatus[]).map((status) => (
                    <button
                      key={status}
                      onClick={() => setFormData({ ...formData, status })}
                      className={`py-2 px-2 rounded-lg text-xs font-medium border-2 transition-all ${
                        formData.status === status
                          ? `${getStatusColor(status)} border-current ring-2 ring-offset-1 ring-current/20`
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {capitalize(status)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Fields */}
              {formData.status !== "absent" && formData.status !== "on-leave" && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check In</label>
                    <input
                      type="time"
                      value={formData.checkIn}
                      onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check Out</label>
                    <input
                      type="time"
                      value={formData.checkOut}
                      onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  placeholder="Optional notes..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3 bg-gray-50">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2 rounded-lg text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
              >
                {editingRecord ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
