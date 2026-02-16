"use client";

import { useState, useMemo, useCallback } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────

type Role = "Admin" | "HR" | "Employee";
type Department = "Engineering" | "Marketing" | "Sales" | "HR" | "Finance" | "Operations";
type EmploymentStatus = "Active" | "On Leave" | "Terminated" | "Probation";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  role: Role;
  position: string;
  employmentStatus: EmploymentStatus;
  dateOfJoining: string;
  salary: number;
  managerId: string | null;
  address: string;
  emergencyContact: string;
}

interface ExportField {
  key: keyof Employee;
  label: string;
  selected: boolean;
}

interface ExportPreset {
  id: string;
  name: string;
  fields: (keyof Employee)[];
  filters: ExportFilters;
}

interface ExportFilters {
  department: Department | "All";
  status: EmploymentStatus | "All";
  role: Role | "All";
  searchQuery: string;
  dateFrom: string;
  dateTo: string;
}

interface ExportHistoryEntry {
  id: string;
  timestamp: string;
  recordCount: number;
  fieldsCount: number;
  filters: string;
  format: string;
}

// ── Mock Data ──────────────────────────────────────────────────────────────────

const MOCK_EMPLOYEES: Employee[] = [
  {
    id: "EMP-001",
    firstName: "Arjun",
    lastName: "Mehta",
    email: "arjun.mehta@zertain.com",
    phone: "+91-98765-43210",
    department: "Engineering",
    role: "Admin",
    position: "VP of Engineering",
    employmentStatus: "Active",
    dateOfJoining: "2021-03-15",
    salary: 185000,
    managerId: null,
    address: "42 Tech Park, Bengaluru, KA 560001",
    emergencyContact: "+91-98765-00001",
  },
  {
    id: "EMP-002",
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya.sharma@zertain.com",
    phone: "+91-87654-32109",
    department: "HR",
    role: "HR",
    position: "HR Director",
    employmentStatus: "Active",
    dateOfJoining: "2020-07-01",
    salary: 145000,
    managerId: null,
    address: "15 Corporate Avenue, Mumbai, MH 400001",
    emergencyContact: "+91-87654-00002",
  },
  {
    id: "EMP-003",
    firstName: "Rahul",
    lastName: "Gupta",
    email: "rahul.gupta@zertain.com",
    phone: "+91-76543-21098",
    department: "Engineering",
    role: "Employee",
    position: "Senior Frontend Developer",
    employmentStatus: "Active",
    dateOfJoining: "2022-01-10",
    salary: 120000,
    managerId: "EMP-001",
    address: "78 Innovation Hub, Hyderabad, TS 500032",
    emergencyContact: "+91-76543-00003",
  },
  {
    id: "EMP-004",
    firstName: "Sneha",
    lastName: "Patel",
    email: "sneha.patel@zertain.com",
    phone: "+91-65432-10987",
    department: "Marketing",
    role: "Employee",
    position: "Marketing Manager",
    employmentStatus: "On Leave",
    dateOfJoining: "2021-09-20",
    salary: 110000,
    managerId: null,
    address: "23 Business District, Pune, MH 411001",
    emergencyContact: "+91-65432-00004",
  },
  {
    id: "EMP-005",
    firstName: "Vikram",
    lastName: "Singh",
    email: "vikram.singh@zertain.com",
    phone: "+91-54321-09876",
    department: "Sales",
    role: "Employee",
    position: "Sales Lead",
    employmentStatus: "Active",
    dateOfJoining: "2023-04-05",
    salary: 95000,
    managerId: null,
    address: "56 Commerce Street, Delhi, DL 110001",
    emergencyContact: "+91-54321-00005",
  },
  {
    id: "EMP-006",
    firstName: "Ananya",
    lastName: "Reddy",
    email: "ananya.reddy@zertain.com",
    phone: "+91-43210-98765",
    department: "Finance",
    role: "Employee",
    position: "Financial Analyst",
    employmentStatus: "Probation",
    dateOfJoining: "2024-11-01",
    salary: 85000,
    managerId: null,
    address: "34 Finance Tower, Chennai, TN 600001",
    emergencyContact: "+91-43210-00006",
  },
  {
    id: "EMP-007",
    firstName: "Karthik",
    lastName: "Nair",
    email: "karthik.nair@zertain.com",
    phone: "+91-32109-87654",
    department: "Operations",
    role: "Employee",
    position: "Operations Coordinator",
    employmentStatus: "Active",
    dateOfJoining: "2022-06-15",
    salary: 78000,
    managerId: null,
    address: "90 Logistics Park, Kochi, KL 682001",
    emergencyContact: "+91-32109-00007",
  },
  {
    id: "EMP-008",
    firstName: "Deepika",
    lastName: "Joshi",
    email: "deepika.joshi@zertain.com",
    phone: "+91-21098-76543",
    department: "Engineering",
    role: "Employee",
    position: "Backend Developer",
    employmentStatus: "Terminated",
    dateOfJoining: "2021-11-20",
    salary: 105000,
    managerId: "EMP-001",
    address: "67 Code Campus, Bengaluru, KA 560002",
    emergencyContact: "+91-21098-00008",
  },
];

const ALL_FIELDS: ExportField[] = [
  { key: "id", label: "Employee ID", selected: true },
  { key: "firstName", label: "First Name", selected: true },
  { key: "lastName", label: "Last Name", selected: true },
  { key: "email", label: "Email", selected: true },
  { key: "phone", label: "Phone", selected: false },
  { key: "department", label: "Department", selected: true },
  { key: "role", label: "Role", selected: true },
  { key: "position", label: "Position", selected: true },
  { key: "employmentStatus", label: "Employment Status", selected: true },
  { key: "dateOfJoining", label: "Date of Joining", selected: false },
  { key: "salary", label: "Salary", selected: false },
  { key: "managerId", label: "Manager ID", selected: false },
  { key: "address", label: "Address", selected: false },
  { key: "emergencyContact", label: "Emergency Contact", selected: false },
];

const DEFAULT_PRESETS: ExportPreset[] = [
  {
    id: "preset-1",
    name: "Basic Info",
    fields: ["id", "firstName", "lastName", "email", "department", "position"],
    filters: { department: "All", status: "All", role: "All", searchQuery: "", dateFrom: "", dateTo: "" },
  },
  {
    id: "preset-2",
    name: "Contact Details",
    fields: ["id", "firstName", "lastName", "email", "phone", "address", "emergencyContact"],
    filters: { department: "All", status: "All", role: "All", searchQuery: "", dateFrom: "", dateTo: "" },
  },
  {
    id: "preset-3",
    name: "Active Engineers",
    fields: ["id", "firstName", "lastName", "email", "position", "dateOfJoining", "salary"],
    filters: { department: "Engineering", status: "Active", role: "All", searchQuery: "", dateFrom: "", dateTo: "" },
  },
];

const DEPARTMENTS: Department[] = ["Engineering", "Marketing", "Sales", "HR", "Finance", "Operations"];
const STATUSES: EmploymentStatus[] = ["Active", "On Leave", "Terminated", "Probation"];
const ROLES: Role[] = ["Admin", "HR", "Employee"];

// ── Helpers ────────────────────────────────────────────────────────────────────

function escapeCSVField(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function generateCSV(employees: Employee[], fields: ExportField[]): string {
  const selectedFields = fields.filter((f) => f.selected);
  const header = selectedFields.map((f) => escapeCSVField(f.label)).join(",");
  const rows = employees.map((emp) =>
    selectedFields
      .map((f) => {
        const val = emp[f.key];
        return escapeCSVField(val === null ? "" : String(val));
      })
      .join(",")
  );
  return [header, ...rows].join("\n");
}

function downloadCSV(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

// ── Status Badge ───────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: EmploymentStatus }) {
  const colors: Record<EmploymentStatus, string> = {
    Active: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
    "On Leave": "bg-amber-100 text-amber-800 ring-amber-600/20",
    Terminated: "bg-red-100 text-red-800 ring-red-600/20",
    Probation: "bg-sky-100 text-sky-800 ring-sky-600/20",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colors[status]}`}>
      {status}
    </span>
  );
}

// ── Icons (inline SVG) ─────────────────────────────────────────────────────────

function IconDownload({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  );
}

function IconSearch({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function IconFilter({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
    </svg>
  );
}

function IconCheck({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

function IconX({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function IconSave({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
    </svg>
  );
}

function IconClock({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconEye({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function IconTrash({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function DataExportPage() {
  const [fields, setFields] = useState<ExportField[]>(ALL_FIELDS.map((f) => ({ ...f })));
  const [filters, setFilters] = useState<ExportFilters>({
    department: "All",
    status: "All",
    role: "All",
    searchQuery: "",
    dateFrom: "",
    dateTo: "",
  });
  const [presets, setPresets] = useState<ExportPreset[]>(DEFAULT_PRESETS);
  const [exportHistory, setExportHistory] = useState<ExportHistoryEntry[]>([]);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"fields" | "filters" | "preview" | "history">("fields");

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    return MOCK_EMPLOYEES.filter((emp) => {
      if (filters.department !== "All" && emp.department !== filters.department) return false;
      if (filters.status !== "All" && emp.employmentStatus !== filters.status) return false;
      if (filters.role !== "All" && emp.role !== filters.role) return false;
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const searchable = `${emp.firstName} ${emp.lastName} ${emp.email} ${emp.id} ${emp.position}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      if (filters.dateFrom && emp.dateOfJoining < filters.dateFrom) return false;
      if (filters.dateTo && emp.dateOfJoining > filters.dateTo) return false;
      return true;
    });
  }, [filters]);

  const selectedFieldCount = fields.filter((f) => f.selected).length;

  // Toggle field selection
  const toggleField = (key: keyof Employee) => {
    setFields((prev) => prev.map((f) => (f.key === key ? { ...f, selected: !f.selected } : f)));
  };

  const selectAllFields = () => setFields((prev) => prev.map((f) => ({ ...f, selected: true })));
  const deselectAllFields = () => setFields((prev) => prev.map((f) => ({ ...f, selected: false })));

  // Apply a preset
  const applyPreset = (preset: ExportPreset) => {
    setFields((prev) =>
      prev.map((f) => ({ ...f, selected: preset.fields.includes(f.key) }))
    );
    setFilters(preset.filters);
    showToast(`Preset "${preset.name}" applied`);
  };

  // Save current as preset
  const savePreset = () => {
    if (!presetName.trim()) return;
    const newPreset: ExportPreset = {
      id: `preset-${Date.now()}`,
      name: presetName.trim(),
      fields: fields.filter((f) => f.selected).map((f) => f.key),
      filters: { ...filters },
    };
    setPresets((prev) => [...prev, newPreset]);
    setPresetName("");
    setShowPresetModal(false);
    showToast(`Preset "${newPreset.name}" saved`);
  };

  // Delete preset
  const deletePreset = (id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
    showToast("Preset deleted");
  };

  // Export to CSV
  const handleExport = () => {
    if (selectedFieldCount === 0) {
      showToast("Please select at least one field to export");
      return;
    }
    if (filteredEmployees.length === 0) {
      showToast("No records match the current filters");
      return;
    }

    const csv = generateCSV(filteredEmployees, fields);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const filename = `employee-export-${timestamp}.csv`;
    downloadCSV(csv, filename);

    const filterSummary = [
      filters.department !== "All" ? `Dept: ${filters.department}` : null,
      filters.status !== "All" ? `Status: ${filters.status}` : null,
      filters.role !== "All" ? `Role: ${filters.role}` : null,
      filters.searchQuery ? `Search: "${filters.searchQuery}"` : null,
    ]
      .filter(Boolean)
      .join(", ") || "No filters";

    setExportHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        recordCount: filteredEmployees.length,
        fieldsCount: selectedFieldCount,
        filters: filterSummary,
        format: "CSV",
      },
      ...prev,
    ]);

    showToast(`Exported ${filteredEmployees.length} records to ${filename}`);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({ department: "All", status: "All", role: "All", searchQuery: "", dateFrom: "", dateTo: "" });
    showToast("Filters reset");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in">
          <div className="flex items-center gap-3 rounded-lg bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">
            <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
            <button onClick={() => setToastMessage(null)} className="ml-2 text-gray-400 hover:text-white">
              <IconX className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600">
                <IconDownload className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Data Export</h1>
                <p className="text-xs text-gray-500">Employee Management System &mdash; Zertain</p>
              </div>
            </div>
            <button
              onClick={handleExport}
              disabled={selectedFieldCount === 0 || filteredEmployees.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <IconDownload className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Employees</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{MOCK_EMPLOYEES.length}</p>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Filtered Records</p>
            <p className="mt-1 text-2xl font-bold text-indigo-600">{filteredEmployees.length}</p>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Selected Fields</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {selectedFieldCount}
              <span className="text-sm font-normal text-gray-400"> / {fields.length}</span>
            </p>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Export History</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{exportHistory.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel: Configuration */}
          <div className="lg:col-span-1 space-y-6">
            {/* Presets */}
            <div className="rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h2 className="text-sm font-semibold text-gray-900">Export Presets</h2>
                <button
                  onClick={() => setShowPresetModal(true)}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition"
                >
                  + Save Current
                </button>
              </div>
              <div className="divide-y divide-gray-50">
                {presets.map((preset) => (
                  <div key={preset.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition">
                    <button
                      onClick={() => applyPreset(preset)}
                      className="flex-1 text-left text-sm text-gray-700 hover:text-indigo-600 font-medium transition"
                    >
                      {preset.name}
                      <span className="ml-2 text-xs text-gray-400">{preset.fields.length} fields</span>
                    </button>
                    {!DEFAULT_PRESETS.find((d) => d.id === preset.id) && (
                      <button
                        onClick={() => deletePreset(preset.id)}
                        className="ml-2 text-gray-400 hover:text-red-500 transition"
                      >
                        <IconTrash className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
              <div className="flex border-b border-gray-100">
                {(["fields", "filters"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 text-center text-xs font-semibold uppercase tracking-wide transition ${
                      activeTab === tab
                        ? "text-indigo-600 border-b-2 border-indigo-600"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    {tab === "fields" ? "Fields" : "Filters"}
                  </button>
                ))}
              </div>

              {activeTab === "fields" && (
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs text-gray-500">{selectedFieldCount} of {fields.length} selected</p>
                    <div className="flex gap-2">
                      <button onClick={selectAllFields} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                        All
                      </button>
                      <span className="text-gray-300">|</span>
                      <button onClick={deselectAllFields} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                        None
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {fields.map((field) => (
                      <label
                        key={field.key}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-pointer transition ${
                          field.selected ? "bg-indigo-50" : "hover:bg-gray-50"
                        }`}
                      >
                        <div
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition ${
                            field.selected
                              ? "border-indigo-600 bg-indigo-600"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {field.selected && <IconCheck className="w-3 h-3 text-white" />}
                        </div>
                        <input
                          type="checkbox"
                          checked={field.selected}
                          onChange={() => toggleField(field.key)}
                          className="sr-only"
                        />
                        <span className={`text-sm ${
                          field.selected ? "text-indigo-900 font-medium" : "text-gray-600"
                        }`}>
                          {field.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "filters" && (
                <div className="p-5 space-y-4">
                  {/* Search */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Search</label>
                    <div className="relative">
                      <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={filters.searchQuery}
                        onChange={(e) => setFilters((f) => ({ ...f, searchQuery: e.target.value }))}
                        placeholder="Name, email, ID, position..."
                        className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Department */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Department</label>
                    <select
                      value={filters.department}
                      onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value as Department | "All" }))}
                      className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                    >
                      <option value="All">All Departments</option>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Employment Status</label>
                    <select
                      value={filters.status}
                      onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value as EmploymentStatus | "All" }))}
                      className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                    >
                      <option value="All">All Statuses</option>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Role</label>
                    <select
                      value={filters.role}
                      onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value as Role | "All" }))}
                      className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                    >
                      <option value="All">All Roles</option>
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>

                  {/* Date Range */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">Joined From</label>
                      <input
                        type="date"
                        value={filters.dateFrom}
                        onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
                        className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">Joined To</label>
                      <input
                        type="date"
                        value={filters.dateTo}
                        onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))}
                        className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    onClick={resetFilters}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Preview Table + History */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Filters */}
            {(filters.department !== "All" || filters.status !== "All" || filters.role !== "All" || filters.searchQuery || filters.dateFrom || filters.dateTo) && (
              <div className="flex flex-wrap items-center gap-2">
                <IconFilter className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500">Active filters:</span>
                {filters.department !== "All" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">
                    {filters.department}
                    <button onClick={() => setFilters((f) => ({ ...f, department: "All" }))}>
                      <IconX className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.status !== "All" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                    {filters.status}
                    <button onClick={() => setFilters((f) => ({ ...f, status: "All" }))}>
                      <IconX className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.role !== "All" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
                    {filters.role}
                    <button onClick={() => setFilters((f) => ({ ...f, role: "All" }))}>
                      <IconX className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.searchQuery && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                    &quot;{filters.searchQuery}&quot;
                    <button onClick={() => setFilters((f) => ({ ...f, searchQuery: "" }))}>
                      <IconX className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {(filters.dateFrom || filters.dateTo) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700">
                    {filters.dateFrom || "..."} → {filters.dateTo || "..."}
                    <button onClick={() => setFilters((f) => ({ ...f, dateFrom: "", dateTo: "" }))}>
                      <IconX className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Preview Table */}
            <div className="rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <div className="flex items-center gap-2">
                  <IconEye className="w-4 h-4 text-gray-400" />
                  <h2 className="text-sm font-semibold text-gray-900">Export Preview</h2>
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                    {filteredEmployees.length} records
                  </span>
                </div>
                <button
                  onClick={() => setShowPreviewModal(true)}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition"
                >
                  Full Preview
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {fields
                        .filter((f) => f.selected)
                        .map((f) => (
                          <th
                            key={f.key}
                            className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
                          >
                            {f.label}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredEmployees.length === 0 ? (
                      <tr>
                        <td colSpan={selectedFieldCount || 1} className="px-4 py-12 text-center text-sm text-gray-400">
                          No records match the current filters
                        </td>
                      </tr>
                    ) : (
                      filteredEmployees.map((emp) => (
                        <tr key={emp.id} className="hover:bg-gray-50 transition">
                          {fields
                            .filter((f) => f.selected)
                            .map((f) => (
                              <td key={f.key} className="whitespace-nowrap px-4 py-3 text-gray-700">
                                {f.key === "employmentStatus" ? (
                                  <StatusBadge status={emp.employmentStatus} />
                                ) : f.key === "salary" ? (
                                  formatCurrency(emp[f.key] as number)
                                ) : f.key === "managerId" ? (
                                  emp[f.key] || <span className="text-gray-300">&mdash;</span>
                                ) : (
                                  String(emp[f.key] ?? "")
                                )}
                              </td>
                            ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {selectedFieldCount === 0 && (
                <div className="px-4 py-12 text-center text-sm text-gray-400">
                  Select at least one field to see the preview
                </div>
              )}
            </div>

            {/* Export History */}
            <div className="rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
              <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
                <IconClock className="w-4 h-4 text-gray-400" />
                <h2 className="text-sm font-semibold text-gray-900">Export History</h2>
              </div>
              {exportHistory.length === 0 ? (
                <div className="px-4 py-12 text-center text-sm text-gray-400">
                  No exports yet. Configure your fields and filters, then click &quot;Export CSV&quot;.
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {exportHistory.map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between px-5 py-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {entry.recordCount} records &middot; {entry.fieldsCount} fields
                        </p>
                        <p className="text-xs text-gray-500">{entry.filters}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          {entry.format}
                        </span>
                        <p className="mt-1 text-xs text-gray-400">{entry.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Save Preset Modal */}
      {showPresetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Save Export Preset</h3>
              <button onClick={() => setShowPresetModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <IconX className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Save your current field selection and filters as a reusable preset.
            </p>
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Preset Name</label>
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="e.g., Monthly HR Report"
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                onKeyDown={(e) => e.key === "Enter" && savePreset()}
                autoFocus
              />
            </div>
            <div className="rounded-lg bg-gray-50 p-3 mb-6">
              <p className="text-xs text-gray-500">
                <span className="font-medium text-gray-700">{selectedFieldCount}</span> fields selected &middot;{" "}
                <span className="font-medium text-gray-700">{filteredEmployees.length}</span> records matching filters
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowPresetModal(false)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={savePreset}
                disabled={!presetName.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <IconSave className="w-4 h-4" />
                Save Preset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-5xl max-h-[85vh] flex flex-col rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 shrink-0">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Full Export Preview</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {filteredEmployees.length} records &middot; {selectedFieldCount} fields &middot; CSV format
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    handleExport();
                    setShowPreviewModal(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition"
                >
                  <IconDownload className="w-4 h-4" />
                  Download
                </button>
                <button onClick={() => setShowPreviewModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                  <IconX className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="overflow-auto flex-1">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      #
                    </th>
                    {fields
                      .filter((f) => f.selected)
                      .map((f) => (
                        <th
                          key={f.key}
                          className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
                        >
                          {f.label}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredEmployees.map((emp, idx) => (
                    <tr key={emp.id} className="hover:bg-indigo-50/50 transition">
                      <td className="whitespace-nowrap px-4 py-3 text-gray-400 text-xs">{idx + 1}</td>
                      {fields
                        .filter((f) => f.selected)
                        .map((f) => (
                          <td key={f.key} className="whitespace-nowrap px-4 py-3 text-gray-700">
                            {f.key === "employmentStatus" ? (
                              <StatusBadge status={emp.employmentStatus} />
                            ) : f.key === "salary" ? (
                              formatCurrency(emp[f.key] as number)
                            ) : f.key === "managerId" ? (
                              emp[f.key] || <span className="text-gray-300">&mdash;</span>
                            ) : (
                              String(emp[f.key] ?? "")
                            )}
                          </td>
                        ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-gray-100 px-6 py-3 bg-gray-50 rounded-b-2xl shrink-0">
              <p className="text-xs text-gray-500 text-center">
                Preview shows all {filteredEmployees.length} records that will be exported
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
