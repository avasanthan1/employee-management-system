"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";

// ============================================================================
// TYPES
// ============================================================================

type Department = "Engineering" | "Human Resources" | "Marketing" | "Sales" | "Finance" | "Operations" | "Design";
type Role = "Admin" | "HR" | "Employee" | "Manager" | "Director";
type EmploymentStatus = "Active" | "On Leave" | "Terminated" | "Probation";
type ViewMode = "table" | "cards";
type SortField = "name" | "department" | "role" | "status" | "joinDate" | "email";
type SortDirection = "asc" | "desc";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  role: Role;
  jobTitle: string;
  status: EmploymentStatus;
  joinDate: string;
  avatar: string;
  location: string;
  reportingTo: string;
}

interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  role: Role;
  jobTitle: string;
  status: EmploymentStatus;
  joinDate: string;
  location: string;
  reportingTo: string;
}

interface Filters {
  department: Department | "All";
  role: Role | "All";
  status: EmploymentStatus | "All";
}

// ============================================================================
// CONSTANTS
// ============================================================================

const DEPARTMENTS: Department[] = ["Engineering", "Human Resources", "Marketing", "Sales", "Finance", "Operations", "Design"];
const ROLES: Role[] = ["Admin", "HR", "Employee", "Manager", "Director"];
const STATUSES: EmploymentStatus[] = ["Active", "On Leave", "Terminated", "Probation"];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: "EMP-001",
    firstName: "Aisha",
    lastName: "Patel",
    email: "aisha.patel@zertain.com",
    phone: "+1 (555) 101-2001",
    department: "Engineering",
    role: "Manager",
    jobTitle: "Engineering Manager",
    status: "Active",
    joinDate: "2021-03-15",
    avatar: "AP",
    location: "San Francisco, CA",
    reportingTo: "Marcus Chen",
  },
  {
    id: "EMP-002",
    firstName: "Marcus",
    lastName: "Chen",
    email: "marcus.chen@zertain.com",
    phone: "+1 (555) 102-2002",
    department: "Engineering",
    role: "Director",
    jobTitle: "VP of Engineering",
    status: "Active",
    joinDate: "2019-08-01",
    avatar: "MC",
    location: "San Francisco, CA",
    reportingTo: "—",
  },
  {
    id: "EMP-003",
    firstName: "Sofia",
    lastName: "Rodriguez",
    email: "sofia.rodriguez@zertain.com",
    phone: "+1 (555) 103-2003",
    department: "Human Resources",
    role: "HR",
    jobTitle: "HR Business Partner",
    status: "Active",
    joinDate: "2022-01-10",
    avatar: "SR",
    location: "Austin, TX",
    reportingTo: "Linda Okafor",
  },
  {
    id: "EMP-004",
    firstName: "James",
    lastName: "Whitfield",
    email: "james.whitfield@zertain.com",
    phone: "+1 (555) 104-2004",
    department: "Marketing",
    role: "Employee",
    jobTitle: "Content Strategist",
    status: "On Leave",
    joinDate: "2023-05-22",
    avatar: "JW",
    location: "New York, NY",
    reportingTo: "Priya Sharma",
  },
  {
    id: "EMP-005",
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya.sharma@zertain.com",
    phone: "+1 (555) 105-2005",
    department: "Marketing",
    role: "Manager",
    jobTitle: "Marketing Manager",
    status: "Active",
    joinDate: "2020-11-03",
    avatar: "PS",
    location: "New York, NY",
    reportingTo: "Marcus Chen",
  },
  {
    id: "EMP-006",
    firstName: "David",
    lastName: "Kimura",
    email: "david.kimura@zertain.com",
    phone: "+1 (555) 106-2006",
    department: "Sales",
    role: "Employee",
    jobTitle: "Account Executive",
    status: "Probation",
    joinDate: "2024-09-01",
    avatar: "DK",
    location: "Chicago, IL",
    reportingTo: "Linda Okafor",
  },
  {
    id: "EMP-007",
    firstName: "Linda",
    lastName: "Okafor",
    email: "linda.okafor@zertain.com",
    phone: "+1 (555) 107-2007",
    department: "Operations",
    role: "Director",
    jobTitle: "COO",
    status: "Active",
    joinDate: "2018-06-20",
    avatar: "LO",
    location: "San Francisco, CA",
    reportingTo: "—",
  },
  {
    id: "EMP-008",
    firstName: "Ethan",
    lastName: "Brooks",
    email: "ethan.brooks@zertain.com",
    phone: "+1 (555) 108-2008",
    department: "Finance",
    role: "Employee",
    jobTitle: "Financial Analyst",
    status: "Terminated",
    joinDate: "2022-07-11",
    avatar: "EB",
    location: "Austin, TX",
    reportingTo: "Linda Okafor",
  },
];

const EMPTY_FORM: EmployeeFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "Engineering",
  role: "Employee",
  jobTitle: "",
  status: "Active",
  joinDate: new Date().toISOString().split("T")[0],
  location: "",
  reportingTo: "",
};

// ============================================================================
// UTILITY HELPERS
// ============================================================================

function getInitials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function generateId(): string {
  return `EMP-${String(Date.now()).slice(-6)}`;
}

const STATUS_STYLES: Record<EmploymentStatus, { bg: string; text: string; dot: string }> = {
  Active: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  "On Leave": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  Terminated: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  Probation: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
};

const AVATAR_COLORS = [
  "bg-indigo-600",
  "bg-rose-600",
  "bg-teal-600",
  "bg-violet-600",
  "bg-orange-600",
  "bg-cyan-600",
  "bg-fuchsia-600",
  "bg-lime-700",
];

function avatarColor(id: string): string {
  const num = parseInt(id.replace(/\D/g, ""), 10) || 0;
  return AVATAR_COLORS[num % AVATAR_COLORS.length];
}

// ============================================================================
// INLINE SUB-COMPONENTS
// ============================================================================

function StatusBadge({ status }: { status: EmploymentStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

function SortIcon({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDirection }) {
  if (field !== sortField) {
    return (
      <svg className="ml-1 h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    );
  }
  return sortDir === "asc" ? (
    <svg className="ml-1 h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  ) : (
    <svg className="ml-1 h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

// ============================================================================
// MODAL COMPONENT
// ============================================================================

function EmployeeModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  title,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: EmployeeFormData) => void;
  initialData: EmployeeFormData;
  title: string;
}) {
  const [form, setForm] = useState<EmployeeFormData>(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof EmployeeFormData, string>>>({});
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setForm(initialData);
    setErrors({});
  }, [initialData, isOpen]);

  const validate = useCallback((): boolean => {
    const e: Partial<Record<keyof EmployeeFormData, string>> = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email format";
    if (!form.phone.trim()) e.phone = "Phone is required";
    if (!form.jobTitle.trim()) e.jobTitle = "Job title is required";
    if (!form.joinDate) e.joinDate = "Join date is required";
    if (!form.location.trim()) e.location = "Location is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [form]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSave(form);
  };

  const update = <K extends keyof EmployeeFormData>(key: K, val: EmployeeFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  if (!isOpen) return null;

  const inputCls = (key: keyof EmployeeFormData) =>
    `block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition focus:outline-none focus:ring-2 ${
      errors[key]
        ? "border-red-300 focus:border-red-500 focus:ring-red-200"
        : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
    }`;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* First Name */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">First Name *</label>
              <input className={inputCls("firstName")} value={form.firstName} onChange={(e) => update("firstName", e.target.value)} />
              {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
            </div>
            {/* Last Name */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Last Name *</label>
              <input className={inputCls("lastName")} value={form.lastName} onChange={(e) => update("lastName", e.target.value)} />
              {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
            </div>
            {/* Email */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email *</label>
              <input type="email" className={inputCls("email")} value={form.email} onChange={(e) => update("email", e.target.value)} />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>
            {/* Phone */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Phone *</label>
              <input className={inputCls("phone")} value={form.phone} onChange={(e) => update("phone", e.target.value)} />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>
            {/* Department */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Department</label>
              <select className={inputCls("department")} value={form.department} onChange={(e) => update("department", e.target.value as Department)}>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            {/* Role */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Role</label>
              <select className={inputCls("role")} value={form.role} onChange={(e) => update("role", e.target.value as Role)}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            {/* Job Title */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Job Title *</label>
              <input className={inputCls("jobTitle")} value={form.jobTitle} onChange={(e) => update("jobTitle", e.target.value)} />
              {errors.jobTitle && <p className="mt-1 text-xs text-red-600">{errors.jobTitle}</p>}
            </div>
            {/* Status */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Status</label>
              <select className={inputCls("status")} value={form.status} onChange={(e) => update("status", e.target.value as EmploymentStatus)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            {/* Join Date */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Join Date *</label>
              <input type="date" className={inputCls("joinDate")} value={form.joinDate} onChange={(e) => update("joinDate", e.target.value)} />
              {errors.joinDate && <p className="mt-1 text-xs text-red-600">{errors.joinDate}</p>}
            </div>
            {/* Location */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Location *</label>
              <input className={inputCls("location")} value={form.location} onChange={(e) => update("location", e.target.value)} />
              {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
            </div>
            {/* Reporting To */}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">Reporting To</label>
              <input className={inputCls("reportingTo")} value={form.reportingTo} onChange={(e) => update("reportingTo", e.target.value)} placeholder="Manager name" />
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
              {title.includes("Edit") ? "Update Employee" : "Add Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// DELETE CONFIRMATION MODAL
// ============================================================================

function DeleteModal({
  isOpen,
  employee,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  employee: Employee | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  if (!isOpen || !employee) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-slate-900">Delete Employee</h3>
        <p className="mt-2 text-sm text-slate-600">
          Are you sure you want to remove <span className="font-medium text-slate-800">{employee.firstName} {employee.lastName}</span> from the directory? This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EMPLOYEE DETAIL DRAWER
// ============================================================================

function DetailDrawer({
  employee,
  onClose,
  onEdit,
}: {
  employee: Employee | null;
  onClose: () => void;
  onEdit: (emp: Employee) => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  if (!employee) return null;

  const info = [
    { label: "Employee ID", value: employee.id },
    { label: "Email", value: employee.email },
    { label: "Phone", value: employee.phone },
    { label: "Department", value: employee.department },
    { label: "Role", value: employee.role },
    { label: "Job Title", value: employee.jobTitle },
    { label: "Location", value: employee.location },
    { label: "Join Date", value: formatDate(employee.joinDate) },
    { label: "Reporting To", value: employee.reportingTo || "—" },
  ];

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="h-full w-full max-w-md overflow-y-auto bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Employee Details</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {/* Profile */}
          <div className="flex items-center gap-4">
            <div className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white ${avatarColor(employee.id)}`}>
              {employee.avatar}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">{employee.firstName} {employee.lastName}</h3>
              <p className="text-sm text-slate-500">{employee.jobTitle}</p>
              <div className="mt-1">
                <StatusBadge status={employee.status} />
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="mt-6 space-y-3">
            {info.map(({ label, value }) => (
              <div key={label} className="flex items-start justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <span className="text-right text-sm font-medium text-slate-800">{value}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => onEdit(employee)}
              className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Edit Employee
            </button>
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function EmployeeDirectoryPage() {
  // State
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({ department: "All", role: "All", status: "All" });
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [showFilters, setShowFilters] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [detailTarget, setDetailTarget] = useState<Employee | null>(null);

  // Derived: filtered + sorted
  const processedEmployees = useMemo(() => {
    let result = [...employees];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (emp) =>
          emp.firstName.toLowerCase().includes(q) ||
          emp.lastName.toLowerCase().includes(q) ||
          emp.email.toLowerCase().includes(q) ||
          emp.jobTitle.toLowerCase().includes(q) ||
          emp.department.toLowerCase().includes(q) ||
          emp.id.toLowerCase().includes(q) ||
          emp.location.toLowerCase().includes(q)
      );
    }

    // Filters
    if (filters.department !== "All") result = result.filter((e) => e.department === filters.department);
    if (filters.role !== "All") result = result.filter((e) => e.role === filters.role);
    if (filters.status !== "All") result = result.filter((e) => e.status === filters.status);

    // Sort
    result.sort((a, b) => {
      let valA: string, valB: string;
      switch (sortField) {
        case "name":
          valA = `${a.firstName} ${a.lastName}`.toLowerCase();
          valB = `${b.firstName} ${b.lastName}`.toLowerCase();
          break;
        case "department":
          valA = a.department.toLowerCase();
          valB = b.department.toLowerCase();
          break;
        case "role":
          valA = a.role.toLowerCase();
          valB = b.role.toLowerCase();
          break;
        case "status":
          valA = a.status.toLowerCase();
          valB = b.status.toLowerCase();
          break;
        case "joinDate":
          valA = a.joinDate;
          valB = b.joinDate;
          break;
        case "email":
          valA = a.email.toLowerCase();
          valB = b.email.toLowerCase();
          break;
        default:
          valA = "";
          valB = "";
      }
      const cmp = valA.localeCompare(valB);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [employees, searchQuery, filters, sortField, sortDir]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(processedEmployees.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedEmployees = processedEmployees.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, filters, pageSize]);

  // Handlers
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setModalOpen(true);
    setDetailTarget(null);
  };

  const handleSave = (data: EmployeeFormData) => {
    if (editingEmployee) {
      setEmployees((prev) =>
        prev.map((e) =>
          e.id === editingEmployee.id
            ? { ...e, ...data, avatar: getInitials(data.firstName, data.lastName) }
            : e
        )
      );
    } else {
      const newEmp: Employee = {
        ...data,
        id: generateId(),
        avatar: getInitials(data.firstName, data.lastName),
      };
      setEmployees((prev) => [newEmp, ...prev]);
    }
    setModalOpen(false);
    setEditingEmployee(null);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      setEmployees((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
  };

  const clearFilters = () => {
    setFilters({ department: "All", role: "All", status: "All" });
    setSearchQuery("");
  };

  const activeFilterCount = [filters.department, filters.role, filters.status].filter((v) => v !== "All").length;

  // Stats
  const stats = useMemo(() => {
    const total = employees.length;
    const active = employees.filter((e) => e.status === "Active").length;
    const onLeave = employees.filter((e) => e.status === "On Leave").length;
    const depts = new Set(employees.map((e) => e.department)).size;
    return { total, active, onLeave, depts };
  }, [employees]);

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Employee Directory</h1>
            <p className="mt-0.5 text-sm text-slate-500">Manage and browse all employee records</p>
          </div>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Employee
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Employees", value: stats.total, icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z", color: "text-indigo-600 bg-indigo-50" },
            { label: "Active", value: stats.active, icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", color: "text-emerald-600 bg-emerald-50" },
            { label: "On Leave", value: stats.onLeave, icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z", color: "text-amber-600 bg-amber-50" },
            { label: "Departments", value: stats.depts, icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4", color: "text-violet-600 bg-violet-50" },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{value}</p>
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search by name, email, title, department, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Toggle Filters */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                showFilters || activeFilterCount > 0
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters
              {activeFilterCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* View Toggle */}
            <div className="flex rounded-lg border border-slate-300 p-0.5">
              <button
                onClick={() => setViewMode("table")}
                className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
                  viewMode === "table" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-800"
                }`}
                title="Table view"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode("cards")}
                className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
                  viewMode === "cards" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-800"
                }`}
                title="Card view"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-600">Department</label>
                <select
                  value={filters.department}
                  onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value as Department | "All" }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-600">Role</label>
                <select
                  value={filters.role}
                  onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value as Role | "All" }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="All">All Roles</option>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value as EmploymentStatus | "All" }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="All">All Statuses</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>

        {/* Results count */}
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing <span className="font-medium text-slate-700">{paginatedEmployees.length}</span> of{" "}
            <span className="font-medium text-slate-700">{processedEmployees.length}</span> employees
          </p>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">Per page:</label>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-200"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Content */}
        {processedEmployees.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">No employees found</h3>
            <p className="mt-1 text-sm text-slate-500">Try adjusting your search or filter criteria.</p>
            <button onClick={clearFilters} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
              Clear all filters
            </button>
          </div>
        ) : viewMode === "table" ? (
          /* TABLE VIEW */
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    {[
                      { field: "name" as SortField, label: "Employee" },
                      { field: "email" as SortField, label: "Email" },
                      { field: "department" as SortField, label: "Department" },
                      { field: "role" as SortField, label: "Role" },
                      { field: "status" as SortField, label: "Status" },
                      { field: "joinDate" as SortField, label: "Join Date" },
                    ].map(({ field, label }) => (
                      <th
                        key={field}
                        className="cursor-pointer whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-700"
                        onClick={() => handleSort(field)}
                      >
                        <span className="inline-flex items-center">
                          {label}
                          <SortIcon field={field} sortField={sortField} sortDir={sortDir} />
                        </span>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedEmployees.map((emp) => (
                    <tr key={emp.id} className="transition hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3">
                        <button onClick={() => setDetailTarget(emp)} className="flex items-center gap-3 text-left">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${avatarColor(emp.id)}`}>
                            {emp.avatar}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 hover:text-indigo-600">{emp.firstName} {emp.lastName}</p>
                            <p className="text-xs text-slate-500">{emp.jobTitle}</p>
                          </div>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{emp.email}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{emp.department}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{emp.role}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(emp.joinDate)}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setDetailTarget(emp)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            title="View details"
                          >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => openEditModal(emp)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                            title="Edit"
                          >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setDeleteTarget(emp)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete"
                          >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* CARD VIEW */
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedEmployees.map((emp) => (
              <div key={emp.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
                <div className="flex items-start justify-between">
                  <button onClick={() => setDetailTarget(emp)} className="flex items-center gap-3 text-left">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${avatarColor(emp.id)}`}>
                      {emp.avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 hover:text-indigo-600">{emp.firstName} {emp.lastName}</p>
                      <p className="text-xs text-slate-500">{emp.jobTitle}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{emp.id}</p>
                    </div>
                  </button>
                  <StatusBadge status={emp.status} />
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {emp.email}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    {emp.department}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {emp.location}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Joined {formatDate(emp.joinDate)}
                  </div>
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                  <button
                    onClick={() => setDetailTarget(emp)}
                    className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    View
                  </button>
                  <button
                    onClick={() => openEditModal(emp)}
                    className="flex-1 rounded-lg border border-indigo-200 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(emp)}
                    className="flex-1 rounded-lg border border-red-200 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {processedEmployees.length > 0 && totalPages > 1 && (
          <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row">
            <p className="text-sm text-slate-500">
              Page <span className="font-medium text-slate-700">{safePage}</span> of{" "}
              <span className="font-medium text-slate-700">{totalPages}</span>
            </p>
            <div className="flex items-center gap-1">
              <button
                disabled={safePage <= 1}
                onClick={() => setPage(1)}
                className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                First
              </button>
              <button
                disabled={safePage <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                .reduce<(number | "dots")[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("dots");
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === "dots" ? (
                    <span key={`dots-${idx}`} className="px-1 text-slate-400">...</span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => setPage(item as number)}
                      className={`h-8 w-8 rounded-md text-xs font-medium transition ${
                        safePage === item
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
              <button
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <button
                disabled={safePage >= totalPages}
                onClick={() => setPage(totalPages)}
                className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Last
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <EmployeeModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEmployee(null);
        }}
        onSave={handleSave}
        initialData={
          editingEmployee
            ? {
                firstName: editingEmployee.firstName,
                lastName: editingEmployee.lastName,
                email: editingEmployee.email,
                phone: editingEmployee.phone,
                department: editingEmployee.department,
                role: editingEmployee.role,
                jobTitle: editingEmployee.jobTitle,
                status: editingEmployee.status,
                joinDate: editingEmployee.joinDate,
                location: editingEmployee.location,
                reportingTo: editingEmployee.reportingTo,
              }
            : EMPTY_FORM
        }
        title={editingEmployee ? "Edit Employee" : "Add New Employee"}
      />

      <DeleteModal
        isOpen={!!deleteTarget}
        employee={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <DetailDrawer
        employee={detailTarget}
        onClose={() => setDetailTarget(null)}
        onEdit={openEditModal}
      />
    </div>
  );
}