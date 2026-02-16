"use client";

import React, { useState, useMemo, useCallback } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Department = "Engineering" | "Human Resources" | "Marketing" | "Finance" | "Operations" | "Sales";
type EmploymentStatus = "Active" | "On Leave" | "Terminated" | "Probation";
type Role = "Admin" | "HR" | "Employee";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  jobTitle: string;
  employmentStatus: EmploymentStatus;
  dateOfJoining: string;
  dateOfBirth: string;
  salary: number;
  address: string;
  emergencyContact: string;
  reportingManager: string;
  avatar: string;
}

interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  jobTitle: string;
  employmentStatus: EmploymentStatus;
  dateOfJoining: string;
  dateOfBirth: string;
  salary: number;
  address: string;
  emergencyContact: string;
  reportingManager: string;
}

const DEPARTMENTS: Department[] = ["Engineering", "Human Resources", "Marketing", "Finance", "Operations", "Sales"];
const STATUSES: EmploymentStatus[] = ["Active", "On Leave", "Terminated", "Probation"];

// ─── Mock Data ───────────────────────────────────────────────────────────────

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: "EMP-001",
    firstName: "Arun",
    lastName: "Kumar",
    email: "arun.kumar@zertain.com",
    phone: "+91 98765 43210",
    department: "Engineering",
    jobTitle: "Senior Software Engineer",
    employmentStatus: "Active",
    dateOfJoining: "2022-03-15",
    dateOfBirth: "1992-07-22",
    salary: 1800000,
    address: "42 MG Road, Bengaluru, Karnataka 560001",
    emergencyContact: "+91 98765 00001",
    reportingManager: "Priya Sharma",
    avatar: "AK",
  },
  {
    id: "EMP-002",
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya.sharma@zertain.com",
    phone: "+91 87654 32109",
    department: "Engineering",
    jobTitle: "Engineering Manager",
    employmentStatus: "Active",
    dateOfJoining: "2020-01-10",
    dateOfBirth: "1988-11-05",
    salary: 2800000,
    address: "15 Indiranagar, Bengaluru, Karnataka 560038",
    emergencyContact: "+91 87654 00002",
    reportingManager: "Vikram Patel",
    avatar: "PS",
  },
  {
    id: "EMP-003",
    firstName: "Ravi",
    lastName: "Desai",
    email: "ravi.desai@zertain.com",
    phone: "+91 76543 21098",
    department: "Human Resources",
    jobTitle: "HR Business Partner",
    employmentStatus: "Active",
    dateOfJoining: "2021-06-20",
    dateOfBirth: "1990-02-14",
    salary: 1500000,
    address: "8 Koramangala, Bengaluru, Karnataka 560034",
    emergencyContact: "+91 76543 00003",
    reportingManager: "Meena Iyer",
    avatar: "RD",
  },
  {
    id: "EMP-004",
    firstName: "Sneha",
    lastName: "Nair",
    email: "sneha.nair@zertain.com",
    phone: "+91 65432 10987",
    department: "Marketing",
    jobTitle: "Marketing Specialist",
    employmentStatus: "On Leave",
    dateOfJoining: "2023-02-01",
    dateOfBirth: "1995-09-30",
    salary: 1200000,
    address: "23 Whitefield, Bengaluru, Karnataka 560066",
    emergencyContact: "+91 65432 00004",
    reportingManager: "Arjun Mehta",
    avatar: "SN",
  },
  {
    id: "EMP-005",
    firstName: "Vikram",
    lastName: "Patel",
    email: "vikram.patel@zertain.com",
    phone: "+91 54321 09876",
    department: "Engineering",
    jobTitle: "VP of Engineering",
    employmentStatus: "Active",
    dateOfJoining: "2019-08-12",
    dateOfBirth: "1985-04-18",
    salary: 4200000,
    address: "1 Palace Road, Bengaluru, Karnataka 560001",
    emergencyContact: "+91 54321 00005",
    reportingManager: "",
    avatar: "VP",
  },
  {
    id: "EMP-006",
    firstName: "Meena",
    lastName: "Iyer",
    email: "meena.iyer@zertain.com",
    phone: "+91 43210 98765",
    department: "Human Resources",
    jobTitle: "Head of HR",
    employmentStatus: "Active",
    dateOfJoining: "2019-11-01",
    dateOfBirth: "1986-12-25",
    salary: 3200000,
    address: "56 JP Nagar, Bengaluru, Karnataka 560078",
    emergencyContact: "+91 43210 00006",
    reportingManager: "",
    avatar: "MI",
  },
  {
    id: "EMP-007",
    firstName: "Karthik",
    lastName: "Reddy",
    email: "karthik.reddy@zertain.com",
    phone: "+91 32109 87654",
    department: "Finance",
    jobTitle: "Financial Analyst",
    employmentStatus: "Probation",
    dateOfJoining: "2024-11-15",
    dateOfBirth: "1997-06-08",
    salary: 1000000,
    address: "34 HSR Layout, Bengaluru, Karnataka 560102",
    emergencyContact: "+91 32109 00007",
    reportingManager: "Lakshmi Rao",
    avatar: "KR",
  },
  {
    id: "EMP-008",
    firstName: "Divya",
    lastName: "Gupta",
    email: "divya.gupta@zertain.com",
    phone: "+91 21098 76543",
    department: "Sales",
    jobTitle: "Sales Executive",
    employmentStatus: "Terminated",
    dateOfJoining: "2022-09-01",
    dateOfBirth: "1993-03-12",
    salary: 900000,
    address: "78 Electronic City, Bengaluru, Karnataka 560100",
    emergencyContact: "+91 21098 00008",
    reportingManager: "Arjun Mehta",
    avatar: "DG",
  },
];

const EMPTY_FORM: EmployeeFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "Engineering",
  jobTitle: "",
  employmentStatus: "Active",
  dateOfJoining: "",
  dateOfBirth: "",
  salary: 0,
  address: "",
  emergencyContact: "",
  reportingManager: "",
};

// ─── Utility ─────────────────────────────────────────────────────────────────

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusColor(status: EmploymentStatus): string {
  switch (status) {
    case "Active":
      return "bg-emerald-100 text-emerald-800";
    case "On Leave":
      return "bg-amber-100 text-amber-800";
    case "Terminated":
      return "bg-red-100 text-red-800";
    case "Probation":
      return "bg-blue-100 text-blue-800";
  }
}

function getAvatarColor(name: string): string {
  const colors = [
    "bg-indigo-600",
    "bg-rose-600",
    "bg-teal-600",
    "bg-amber-600",
    "bg-violet-600",
    "bg-cyan-600",
    "bg-fuchsia-600",
    "bg-emerald-600",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function generateId(): string {
  return `EMP-${String(Math.floor(Math.random() * 9000) + 1000)}`;
}

// ─── Page Component ──────────────────────────────────────────────────────────

export default function EmployeeRecordManagementPage() {
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDepartment, setFilterDepartment] = useState<Department | "All">("All");
  const [filterStatus, setFilterStatus] = useState<EmploymentStatus | "All">("All");
  const [sortField, setSortField] = useState<"name" | "department" | "dateOfJoining" | "salary">("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [currentRole] = useState<Role>("Admin");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof EmployeeFormData, string>>>({});

  // Profile view state
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showProfile, setShowProfile] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // ─── Filtering, Sorting ──────────────────────────────────────────────────

  const filteredEmployees = useMemo(() => {
    let result = [...employees];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.firstName.toLowerCase().includes(q) ||
          e.lastName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.jobTitle.toLowerCase().includes(q)
      );
    }

    // Department filter
    if (filterDepartment !== "All") {
      result = result.filter((e) => e.department === filterDepartment);
    }

    // Status filter
    if (filterStatus !== "All") {
      result = result.filter((e) => e.employmentStatus === filterStatus);
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "name":
          cmp = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
          break;
        case "department":
          cmp = a.department.localeCompare(b.department);
          break;
        case "dateOfJoining":
          cmp = new Date(a.dateOfJoining).getTime() - new Date(b.dateOfJoining).getTime();
          break;
        case "salary":
          cmp = a.salary - b.salary;
          break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });

    return result;
  }, [employees, searchQuery, filterDepartment, filterStatus, sortField, sortDirection]);

  // ─── Stats ───────────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const active = employees.filter((e) => e.employmentStatus === "Active").length;
    const onLeave = employees.filter((e) => e.employmentStatus === "On Leave").length;
    const probation = employees.filter((e) => e.employmentStatus === "Probation").length;
    const departments = new Set(employees.map((e) => e.department)).size;
    return { total: employees.length, active, onLeave, probation, departments };
  }, [employees]);

  // ─── Form Validation ─────────────────────────────────────────────────────

  const validateForm = useCallback((): boolean => {
    const errors: Partial<Record<keyof EmployeeFormData, string>> = {};
    if (!formData.firstName.trim()) errors.firstName = "First name is required";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = "Invalid email format";
    if (!formData.phone.trim()) errors.phone = "Phone is required";
    if (!formData.jobTitle.trim()) errors.jobTitle = "Job title is required";
    if (!formData.dateOfJoining) errors.dateOfJoining = "Joining date is required";
    if (!formData.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    if (formData.salary <= 0) errors.salary = "Salary must be greater than 0";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  // ─── Actions ──────────────────────────────────────────────────────────────

  const openAddModal = () => {
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setModalMode("add");
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (emp: Employee) => {
    setFormData({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone,
      department: emp.department,
      jobTitle: emp.jobTitle,
      employmentStatus: emp.employmentStatus,
      dateOfJoining: emp.dateOfJoining,
      dateOfBirth: emp.dateOfBirth,
      salary: emp.salary,
      address: emp.address,
      emergencyContact: emp.emergencyContact,
      reportingManager: emp.reportingManager,
    });
    setFormErrors({});
    setModalMode("edit");
    setEditingId(emp.id);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!validateForm()) return;

    if (modalMode === "add") {
      const newEmp: Employee = {
        id: generateId(),
        ...formData,
        avatar: `${formData.firstName[0]}${formData.lastName[0]}`.toUpperCase(),
      };
      setEmployees((prev) => [newEmp, ...prev]);
    } else if (editingId) {
      setEmployees((prev) =>
        prev.map((e) =>
          e.id === editingId
            ? { ...e, ...formData, avatar: `${formData.firstName[0]}${formData.lastName[0]}`.toUpperCase() }
            : e
        )
      );
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setEmployees((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setShowDeleteConfirm(false);
    setDeleteTarget(null);
    if (showProfile && selectedEmployee?.id === deleteTarget.id) {
      setShowProfile(false);
      setSelectedEmployee(null);
    }
  };

  const openProfile = (emp: Employee) => {
    setSelectedEmployee(emp);
    setShowProfile(true);
  };

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const canEdit = currentRole === "Admin" || currentRole === "HR";
  const canDelete = currentRole === "Admin";

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Employee Records</h1>
                <p className="text-xs text-gray-500">Zertain Employee Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                {currentRole}
              </span>
              {canEdit && (
                <button
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Add Employee
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[
            { label: "Total Employees", value: stats.total, color: "text-gray-900" },
            { label: "Active", value: stats.active, color: "text-emerald-600" },
            { label: "On Leave", value: stats.onLeave, color: "text-amber-600" },
            { label: "Probation", value: stats.probation, color: "text-blue-600" },
            { label: "Departments", value: stats.departments, color: "text-violet-600" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
              <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Search, Filters, View Toggle */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              <input
                type="text"
                placeholder="Search by name, email, ID, or title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            {/* Department Filter */}
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value as Department | "All")}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as EmploymentStatus | "All")}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {/* Sort */}
            <select
              value={`${sortField}-${sortDirection}`}
              onChange={(e) => {
                const [f, d] = e.target.value.split("-");
                setSortField(f as typeof sortField);
                setSortDirection(d as "asc" | "desc");
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
            >
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
              <option value="department-asc">Department A-Z</option>
              <option value="dateOfJoining-desc">Newest First</option>
              <option value="dateOfJoining-asc">Oldest First</option>
              <option value="salary-desc">Salary High-Low</option>
              <option value="salary-asc">Salary Low-High</option>
            </select>

            {/* View Toggle */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-2 text-sm ${viewMode === "table" ? "bg-indigo-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M12 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M21.375 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125M12 17.25v-5.25" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode("cards")}
                className={`px-3 py-2 text-sm ${viewMode === "cards" ? "bg-indigo-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mt-3 text-xs text-gray-500">
            Showing {filteredEmployees.length} of {employees.length} employees
          </div>
        </div>

        {/* No Results */}
        {filteredEmployees.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.318A4.486 4.486 0 0012.016 15a4.486 4.486 0 00-3.198 1.318M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
            </svg>
            <p className="text-gray-500 font-medium">No employees found</p>
            <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filter criteria</p>
          </div>
        )}

        {/* Table View */}
        {viewMode === "table" && filteredEmployees.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                      onClick={() => handleSort("name")}
                    >
                      <span className="flex items-center gap-1">
                        Employee
                        {sortField === "name" && <span>{sortDirection === "asc" ? "↑" : "↓"}</span>}
                      </span>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                      onClick={() => handleSort("department")}
                    >
                      <span className="flex items-center gap-1">
                        Department
                        {sortField === "department" && <span>{sortDirection === "asc" ? "↑" : "↓"}</span>}
                      </span>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Job Title</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                      onClick={() => handleSort("dateOfJoining")}
                    >
                      <span className="flex items-center gap-1">
                        Joined
                        {sortField === "dateOfJoining" && <span>{sortDirection === "asc" ? "↑" : "↓"}</span>}
                      </span>
                    </th>
                    <th
                      className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                      onClick={() => handleSort("salary")}
                    >
                      <span className="flex items-center justify-end gap-1">
                        Salary
                        {sortField === "salary" && <span>{sortDirection === "asc" ? "↑" : "↓"}</span>}
                      </span>
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full ${getAvatarColor(emp.firstName + emp.lastName)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
                          >
                            {emp.avatar}
                          </div>
                          <div>
                            <button
                              onClick={() => openProfile(emp)}
                              className="text-sm font-medium text-gray-900 hover:text-indigo-600 transition-colors"
                            >
                              {emp.firstName} {emp.lastName}
                            </button>
                            <p className="text-xs text-gray-500">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{emp.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{emp.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{emp.jobTitle}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(emp.employmentStatus)}`}>
                          {emp.employmentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(emp.dateOfJoining)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right font-medium">{formatCurrency(emp.salary)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openProfile(emp)}
                            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                            title="View Profile"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </button>
                          {canEdit && (
                            <button
                              onClick={() => openEditModal(emp)}
                              className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                              title="Edit"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                              </svg>
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => {
                                setDeleteTarget(emp);
                                setShowDeleteConfirm(true);
                              }}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                              title="Delete"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Cards View */}
        {viewMode === "cards" && filteredEmployees.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEmployees.map((emp) => (
              <div key={emp.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-full ${getAvatarColor(emp.firstName + emp.lastName)} flex items-center justify-center text-white text-sm font-bold`}
                    >
                      {emp.avatar}
                    </div>
                    <div>
                      <button
                        onClick={() => openProfile(emp)}
                        className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors text-left"
                      >
                        {emp.firstName} {emp.lastName}
                      </button>
                      <p className="text-xs text-gray-500 font-mono">{emp.id}</p>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(emp.employmentStatus)}`}>
                    {emp.employmentStatus}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                    <span className="text-gray-700">{emp.jobTitle}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
                    </svg>
                    <span className="text-gray-700">{emp.department}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                    <span className="text-gray-500 text-xs truncate">{emp.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                    </svg>
                    <span className="text-gray-500 text-xs">Joined {formatDate(emp.dateOfJoining)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <span className="text-sm font-semibold text-gray-900">{formatCurrency(emp.salary)}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openProfile(emp)}
                      className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                      title="View"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </button>
                    {canEdit && (
                      <button
                        onClick={() => openEditModal(emp)}
                        className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                        </svg>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => {
                          setDeleteTarget(emp);
                          setShowDeleteConfirm(true);
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ═══ Add/Edit Modal ═══ */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {modalMode === "add" ? "Add New Employee" : "Edit Employee"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Name Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.firstName ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                    placeholder="John"
                  />
                  {formErrors.firstName && <p className="text-xs text-red-500 mt-1">{formErrors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.lastName ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                    placeholder="Doe"
                  />
                  {formErrors.lastName && <p className="text-xs text-red-500 mt-1">{formErrors.lastName}</p>}
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.email ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                    placeholder="john.doe@zertain.com"
                  />
                  {formErrors.email && <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.phone ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                    placeholder="+91 98765 43210"
                  />
                  {formErrors.phone && <p className="text-xs text-red-500 mt-1">{formErrors.phone}</p>}
                </div>
              </div>

              {/* Department & Job Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value as Department })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
                  <input
                    type="text"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.jobTitle ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                    placeholder="Software Engineer"
                  />
                  {formErrors.jobTitle && <p className="text-xs text-red-500 mt-1">{formErrors.jobTitle}</p>}
                </div>
              </div>

              {/* Status & Salary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employment Status</label>
                  <select
                    value={formData.employmentStatus}
                    onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value as EmploymentStatus })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Annual Salary (INR) *</label>
                  <input
                    type="number"
                    value={formData.salary || ""}
                    onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.salary ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                    placeholder="1200000"
                  />
                  {formErrors.salary && <p className="text-xs text-red-500 mt-1">{formErrors.salary}</p>}
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Joining *</label>
                  <input
                    type="date"
                    value={formData.dateOfJoining}
                    onChange={(e) => setFormData({ ...formData, dateOfJoining: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.dateOfJoining ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                  />
                  {formErrors.dateOfJoining && <p className="text-xs text-red-500 mt-1">{formErrors.dateOfJoining}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formErrors.dateOfBirth ? "border-red-300 bg-red-50" : "border-gray-300"
                    }`}
                  />
                  {formErrors.dateOfBirth && <p className="text-xs text-red-500 mt-1">{formErrors.dateOfBirth}</p>}
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="123 Street, City, State 560001"
                />
              </div>

              {/* Emergency Contact & Reporting Manager */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                  <input
                    type="text"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="+91 98765 00000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reporting Manager</label>
                  <input
                    type="text"
                    value={formData.reportingManager}
                    onChange={(e) => setFormData({ ...formData, reportingManager: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Manager Name"
                  />
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-2xl flex items-center justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                {modalMode === "add" ? "Add Employee" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Employee Profile Modal ═══ */}
      {showProfile && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowProfile(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="relative bg-gradient-to-br from-indigo-600 to-violet-700 px-6 pt-6 pb-12 rounded-t-2xl">
              <button
                onClick={() => setShowProfile(false)}
                className="absolute top-4 right-4 p-1 text-white/70 hover:text-white rounded-md hover:bg-white/10"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="flex items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-white text-xl font-bold border-2 border-white/30`}
                >
                  {selectedEmployee.avatar}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {selectedEmployee.firstName} {selectedEmployee.lastName}
                  </h3>
                  <p className="text-indigo-200 text-sm">{selectedEmployee.jobTitle}</p>
                  <p className="text-indigo-300 text-xs font-mono mt-0.5">{selectedEmployee.id}</p>
                </div>
              </div>
            </div>

            <div className="-mt-6 mx-6 mb-6">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(
                        selectedEmployee.employmentStatus
                      )}`}
                    >
                      {selectedEmployee.employmentStatus}
                    </span>
                    <span className="text-lg font-bold text-gray-900">{formatCurrency(selectedEmployee.salary)}</span>
                  </div>

                  <hr className="border-gray-100" />

                  {[
                    { label: "Department", value: selectedEmployee.department },
                    { label: "Email", value: selectedEmployee.email },
                    { label: "Phone", value: selectedEmployee.phone },
                    { label: "Date of Birth", value: formatDate(selectedEmployee.dateOfBirth) },
                    { label: "Date of Joining", value: formatDate(selectedEmployee.dateOfJoining) },
                    { label: "Address", value: selectedEmployee.address || "—" },
                    { label: "Emergency Contact", value: selectedEmployee.emergencyContact || "—" },
                    { label: "Reporting Manager", value: selectedEmployee.reportingManager || "—" },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-start gap-4">
                      <span className="text-sm text-gray-500 flex-shrink-0">{item.label}</span>
                      <span className="text-sm text-gray-900 font-medium text-right">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {canEdit && (
                <div className="flex items-center gap-3 mt-4">
                  <button
                    onClick={() => {
                      setShowProfile(false);
                      openEditModal(selectedEmployee);
                    }}
                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Edit Employee
                  </button>
                  {canDelete && (
                    <button
                      onClick={() => {
                        setShowProfile(false);
                        setDeleteTarget(selectedEmployee);
                        setShowDeleteConfirm(true);
                      }}
                      className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ Delete Confirmation Modal ═══ */}
      {showDeleteConfirm && deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowDeleteConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 text-center">Delete Employee</h3>
            <p className="text-sm text-gray-500 text-center mt-2">
              Are you sure you want to delete{" "}
              <span className="font-medium text-gray-700">
                {deleteTarget.firstName} {deleteTarget.lastName}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
