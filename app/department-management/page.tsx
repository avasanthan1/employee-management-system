"use client";

import { useState, useMemo, useCallback, Fragment } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────
type Role = "Admin" | "HR" | "Employee";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
}

interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  headId: string | null;
  parentId: string | null;
  employees: string[];
  budget: number;
  location: string;
  status: "Active" | "Inactive" | "Restructuring";
  createdAt: string;
}

interface DepartmentFormData {
  name: string;
  code: string;
  description: string;
  headId: string | null;
  parentId: string | null;
  employees: string[];
  budget: number;
  location: string;
  status: "Active" | "Inactive" | "Restructuring";
}

type ModalMode = "add" | "edit" | "view" | "assign" | "delete" | null;
type ViewMode = "table" | "cards" | "hierarchy";

// ── Mock Data ──────────────────────────────────────────────────────────────────
const INITIAL_EMPLOYEES: Employee[] = [
  { id: "e1", name: "Arun Kumar", email: "arun@zertain.com", role: "Admin", avatar: "AK" },
  { id: "e2", name: "Priya Sharma", email: "priya@zertain.com", role: "HR", avatar: "PS" },
  { id: "e3", name: "Rajesh Patel", email: "rajesh@zertain.com", role: "Employee", avatar: "RP" },
  { id: "e4", name: "Sneha Reddy", email: "sneha@zertain.com", role: "Employee", avatar: "SR" },
  { id: "e5", name: "Vikram Singh", email: "vikram@zertain.com", role: "Employee", avatar: "VS" },
  { id: "e6", name: "Meera Nair", email: "meera@zertain.com", role: "HR", avatar: "MN" },
  { id: "e7", name: "Deepak Joshi", email: "deepak@zertain.com", role: "Employee", avatar: "DJ" },
  { id: "e8", name: "Anita Desai", email: "anita@zertain.com", role: "Employee", avatar: "AD" },
  { id: "e9", name: "Karthik Iyer", email: "karthik@zertain.com", role: "Employee", avatar: "KI" },
  { id: "e10", name: "Lakshmi Rao", email: "lakshmi@zertain.com", role: "Employee", avatar: "LR" },
  { id: "e11", name: "Suresh Menon", email: "suresh@zertain.com", role: "Employee", avatar: "SM" },
  { id: "e12", name: "Divya Pillai", email: "divya@zertain.com", role: "Employee", avatar: "DP" },
  { id: "e13", name: "Naveen Gupta", email: "naveen@zertain.com", role: "Employee", avatar: "NG" },
  { id: "e14", name: "Pooja Verma", email: "pooja@zertain.com", role: "Employee", avatar: "PV" },
  { id: "e15", name: "Rahul Mehta", email: "rahul@zertain.com", role: "Employee", avatar: "RM" },
];

const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: "d1",
    name: "Engineering",
    code: "ENG",
    description: "Software development and technical architecture team responsible for building and maintaining all products.",
    headId: "e1",
    parentId: null,
    employees: ["e1", "e3", "e5", "e7", "e9"],
    budget: 2500000,
    location: "Bangalore - Tower A",
    status: "Active",
    createdAt: "2023-01-15",
  },
  {
    id: "d2",
    name: "Human Resources",
    code: "HR",
    description: "People operations, recruitment, employee relations, and organizational development.",
    headId: "e2",
    parentId: null,
    employees: ["e2", "e6"],
    budget: 800000,
    location: "Bangalore - Tower B",
    status: "Active",
    createdAt: "2023-01-15",
  },
  {
    id: "d3",
    name: "Frontend Team",
    code: "ENG-FE",
    description: "UI/UX development, React/Next.js applications, and design system maintenance.",
    headId: "e3",
    parentId: "d1",
    employees: ["e3", "e9", "e11"],
    budget: 900000,
    location: "Bangalore - Tower A",
    status: "Active",
    createdAt: "2023-03-10",
  },
  {
    id: "d4",
    name: "Backend Team",
    code: "ENG-BE",
    description: "API development, microservices, database management, and cloud infrastructure.",
    headId: "e5",
    parentId: "d1",
    employees: ["e5", "e7", "e13"],
    budget: 1100000,
    location: "Bangalore - Tower A",
    status: "Active",
    createdAt: "2023-03-10",
  },
  {
    id: "d5",
    name: "Marketing",
    code: "MKT",
    description: "Brand management, digital marketing, content strategy, and market research.",
    headId: "e4",
    parentId: null,
    employees: ["e4", "e8", "e12"],
    budget: 1200000,
    location: "Mumbai Office",
    status: "Active",
    createdAt: "2023-02-01",
  },
  {
    id: "d6",
    name: "Finance",
    code: "FIN",
    description: "Financial planning, accounting, budgeting, and compliance management.",
    headId: "e10",
    parentId: null,
    employees: ["e10", "e14"],
    budget: 600000,
    location: "Bangalore - Tower B",
    status: "Active",
    createdAt: "2023-01-20",
  },
  {
    id: "d7",
    name: "Quality Assurance",
    code: "ENG-QA",
    description: "Testing, automation, quality standards, and release management.",
    headId: "e15",
    parentId: "d1",
    employees: ["e15"],
    budget: 500000,
    location: "Bangalore - Tower A",
    status: "Restructuring",
    createdAt: "2023-06-15",
  },
];

const EMPTY_FORM: DepartmentFormData = {
  name: "",
  code: "",
  description: "",
  headId: null,
  parentId: null,
  employees: [],
  budget: 0,
  location: "",
  status: "Active",
};

// ── Helpers ────────────────────────────────────────────────────────────────────
const statusColors: Record<Department["status"], { bg: string; text: string; dot: string }> = {
  Active: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  Inactive: { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  Restructuring: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
};

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

// ── Icons (inline SVG components) ──────────────────────────────────────────────
const Icon = ({ d, className = "w-5 h-5" }: { d: string; className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);

const Icons = {
  plus: "M12 4.5v15m7.5-7.5h-15",
  search: "M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z",
  edit: "M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10",
  trash: "M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0",
  eye: "M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0z",
  close: "M6 18L18 6M6 6l12 12",
  users: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
  building: "M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21",
  chart: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
  table: "M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M10.875 12h-7.5m8.625 0h7.5m-7.5 0c.621 0 1.125.504 1.125 1.125m0 0v1.5c0 .621-.504 1.125-1.125 1.125m1.125-2.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 0v1.5",
  cards: "M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6a1.125 1.125 0 01-1.125-1.125v-3.75zM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-8.25zM2.25 16.5c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-2.25z",
  hierarchy: "M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9",
  chevronDown: "M19.5 8.25l-7.5 7.5-7.5-7.5",
  chevronRight: "M8.25 4.5l7.5 7.5-7.5 7.5",
  userPlus: "M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z",
  mapPin: "M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z",
  currency: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  warning: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z",
};

// ── Page Component ─────────────────────────────────────────────────────────────
export default function DepartmentManagementPage() {
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [employees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<Department["status"] | "All">("All");
  const [locationFilter, setLocationFilter] = useState<string>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [formData, setFormData] = useState<DepartmentFormData>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [sortField, setSortField] = useState<keyof Department>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [expandedHierarchy, setExpandedHierarchy] = useState<Set<string>>(new Set(["d1"]));

  // Current user role simulation
  const [currentRole] = useState<Role>("Admin");
  const canEdit = currentRole === "Admin" || currentRole === "HR";

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const locations = useMemo(
    () => ["All", ...Array.from(new Set(departments.map((d) => d.location)))],
    [departments]
  );

  const getEmployeeById = useCallback(
    (id: string) => employees.find((e) => e.id === id),
    [employees]
  );

  const getDeptById = useCallback(
    (id: string) => departments.find((d) => d.id === id),
    [departments]
  );

  const getChildDepts = useCallback(
    (parentId: string) => departments.filter((d) => d.parentId === parentId),
    [departments]
  );

  // Filtered & sorted departments
  const filteredDepartments = useMemo(() => {
    let result = departments.filter((d) => {
      const matchesSearch =
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.code.toLowerCase().includes(search.toLowerCase()) ||
        d.description.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || d.status === statusFilter;
      const matchesLocation = locationFilter === "All" || d.location === locationFilter;
      return matchesSearch && matchesStatus && matchesLocation;
    });

    result.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });

    return result;
  }, [departments, search, statusFilter, locationFilter, sortField, sortDir]);

  // Stats
  const stats = useMemo(() => {
    const totalEmployees = new Set(departments.flatMap((d) => d.employees)).size;
    const totalBudget = departments.reduce((s, d) => s + d.budget, 0);
    const activeDepts = departments.filter((d) => d.status === "Active").length;
    return { total: departments.length, active: activeDepts, totalEmployees, totalBudget };
  }, [departments]);

  // Top-level departments for hierarchy
  const rootDepartments = useMemo(
    () => departments.filter((d) => d.parentId === null),
    [departments]
  );

  // Form handlers
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Department name is required";
    if (!formData.code.trim()) errors.code = "Department code is required";
    else if (departments.some((d) => d.code === formData.code && d.id !== selectedDept?.id))
      errors.code = "Code already exists";
    if (!formData.description.trim()) errors.description = "Description is required";
    if (formData.budget < 0) errors.budget = "Budget cannot be negative";
    if (!formData.location.trim()) errors.location = "Location is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openAddModal = () => {
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setSelectedDept(null);
    setModalMode("add");
  };

  const openEditModal = (dept: Department) => {
    setFormData({
      name: dept.name,
      code: dept.code,
      description: dept.description,
      headId: dept.headId,
      parentId: dept.parentId,
      employees: [...dept.employees],
      budget: dept.budget,
      location: dept.location,
      status: dept.status,
    });
    setFormErrors({});
    setSelectedDept(dept);
    setModalMode("edit");
  };

  const openViewModal = (dept: Department) => {
    setSelectedDept(dept);
    setModalMode("view");
  };

  const openAssignModal = (dept: Department) => {
    setFormData({
      ...EMPTY_FORM,
      employees: [...dept.employees],
    });
    setSelectedDept(dept);
    setModalMode("assign");
  };

  const openDeleteModal = (dept: Department) => {
    setSelectedDept(dept);
    setModalMode("delete");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedDept(null);
    setFormData(EMPTY_FORM);
    setFormErrors({});
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    if (modalMode === "add") {
      const newDept: Department = {
        id: `d${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setDepartments((prev) => [...prev, newDept]);
      showToast(`Department "${formData.name}" created successfully`);
    } else if (modalMode === "edit" && selectedDept) {
      setDepartments((prev) =>
        prev.map((d) => (d.id === selectedDept.id ? { ...d, ...formData } : d))
      );
      showToast(`Department "${formData.name}" updated successfully`);
    }
    closeModal();
  };

  const handleAssignSubmit = () => {
    if (!selectedDept) return;
    setDepartments((prev) =>
      prev.map((d) => (d.id === selectedDept.id ? { ...d, employees: formData.employees } : d))
    );
    showToast(`Employees assigned to "${selectedDept.name}" successfully`);
    closeModal();
  };

  const handleDelete = () => {
    if (!selectedDept) return;
    const children = getChildDepts(selectedDept.id);
    // Move children to parent of deleted department
    setDepartments((prev) =>
      prev
        .filter((d) => d.id !== selectedDept.id)
        .map((d) =>
          d.parentId === selectedDept.id ? { ...d, parentId: selectedDept.parentId } : d
        )
    );
    showToast(`Department "${selectedDept.name}" deleted${children.length ? " (sub-departments reassigned)" : ""}`);
    closeModal();
  };

  const handleSort = (field: keyof Department) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const toggleEmployeeAssignment = (empId: string) => {
    setFormData((prev) => ({
      ...prev,
      employees: prev.employees.includes(empId)
        ? prev.employees.filter((id) => id !== empId)
        : [...prev.employees, empId],
    }));
  };

  const toggleHierarchyExpand = (deptId: string) => {
    setExpandedHierarchy((prev) => {
      const next = new Set(prev);
      if (next.has(deptId)) next.delete(deptId);
      else next.add(deptId);
      return next;
    });
  };

  // ── Sub-components (inline) ──────────────────────────────────────────────────

  const StatusBadge = ({ status }: { status: Department["status"] }) => {
    const c = statusColors[status];
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
        {status}
      </span>
    );
  };

  const AvatarGroup = ({ employeeIds, max = 4 }: { employeeIds: string[]; max?: number }) => {
    const visible = employeeIds.slice(0, max);
    const remaining = employeeIds.length - max;
    return (
      <div className="flex -space-x-2">
        {visible.map((id) => {
          const emp = getEmployeeById(id);
          return emp ? (
            <div
              key={id}
              className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold border-2 border-white"
              title={emp.name}
            >
              {emp.avatar}
            </div>
          ) : null;
        })}
        {remaining > 0 && (
          <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-semibold border-2 border-white">
            +{remaining}
          </div>
        )}
      </div>
    );
  };

  const SortHeader = ({ field, label }: { field: keyof Department; label: string }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 select-none"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortField === field && (
          <span className="text-indigo-600">{sortDir === "asc" ? "↑" : "↓"}</span>
        )}
      </div>
    </th>
  );

  // Hierarchy tree node
  const HierarchyNode = ({ dept, depth = 0 }: { dept: Department; depth?: number }) => {
    const children = getChildDepts(dept.id);
    const isExpanded = expandedHierarchy.has(dept.id);
    const head = dept.headId ? getEmployeeById(dept.headId) : null;

    return (
      <div className={depth > 0 ? "ml-8 border-l-2 border-indigo-100" : ""}>
        <div
          className={`flex items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors ${
            depth > 0 ? "ml-4" : ""
          }`}
        >
          {children.length > 0 ? (
            <button
              onClick={() => toggleHierarchyExpand(dept.id)}
              className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-200 transition-colors flex-shrink-0"
            >
              <Icon d={isExpanded ? Icons.chevronDown : Icons.chevronRight} className="w-4 h-4 text-gray-500" />
            </button>
          ) : (
            <div className="w-6" />
          )}

          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
            {dept.code.substring(0, 2)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-gray-900 truncate">{dept.name}</h4>
              <span className="text-xs text-gray-400 font-mono">{dept.code}</span>
              <StatusBadge status={dept.status} />
            </div>
            <div className="flex items-center gap-4 mt-0.5 text-xs text-gray-500">
              {head && <span>Head: {head.name}</span>}
              <span>{dept.employees.length} members</span>
              <span>{formatCurrency(dept.budget)}</span>
            </div>
          </div>

          <AvatarGroup employeeIds={dept.employees} max={3} />

          {canEdit && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => openViewModal(dept)}
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                title="View"
              >
                <Icon d={Icons.eye} className="w-4 h-4" />
              </button>
              <button
                onClick={() => openEditModal(dept)}
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                title="Edit"
              >
                <Icon d={Icons.edit} className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {isExpanded &&
          children.map((child) => <HierarchyNode key={child.id} dept={child} depth={depth + 1} />)}
      </div>
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[60] px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all ${
            toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
                <Icon d={Icons.building} className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Department Management</h1>
                <p className="text-xs text-gray-500">Zertain Employee Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                {currentRole}
              </span>
              {canEdit && (
                <button
                  onClick={openAddModal}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <Icon d={Icons.plus} className="w-4 h-4" />
                  Add Department
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Departments", value: stats.total, icon: Icons.building, color: "indigo" },
            { label: "Active Departments", value: stats.active, icon: Icons.chart, color: "emerald" },
            { label: "Total Employees", value: stats.totalEmployees, icon: Icons.users, color: "violet" },
            { label: "Total Budget", value: formatCurrency(stats.totalBudget), icon: Icons.currency, color: "amber" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  stat.color === "indigo"
                    ? "bg-indigo-100 text-indigo-600"
                    : stat.color === "emerald"
                    ? "bg-emerald-100 text-emerald-600"
                    : stat.color === "violet"
                    ? "bg-violet-100 text-violet-600"
                    : "bg-amber-100 text-amber-600"
                }`}
              >
                <Icon d={stat.icon} className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters & View Toggle */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Icon d={Icons.search} className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search departments by name, code, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Filters */}
            <div className="flex gap-3 flex-wrap">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as Department["status"] | "All")}
                className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Restructuring">Restructuring</option>
              </select>

              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === "All" ? "All Locations" : loc}
                  </option>
                ))}
              </select>

              {/* View toggle */}
              <div className="flex bg-gray-100 rounded-xl p-1 gap-0.5">
                {[
                  { mode: "table" as ViewMode, icon: Icons.table, label: "Table" },
                  { mode: "cards" as ViewMode, icon: Icons.cards, label: "Cards" },
                  { mode: "hierarchy" as ViewMode, icon: Icons.hierarchy, label: "Hierarchy" },
                ].map(({ mode, icon, label }) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      viewMode === mode
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                    title={label}
                  >
                    <Icon d={icon} className="w-4 h-4" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {filteredDepartments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <Icon d={Icons.building} className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <h3 className="text-gray-500 font-medium">No departments found</h3>
            <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : viewMode === "table" ? (
          /* Table View */
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <SortHeader field="name" label="Department" />
                    <SortHeader field="code" label="Code" />
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Head
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Employees
                    </th>
                    <SortHeader field="budget" label="Budget" />
                    <SortHeader field="location" label="Location" />
                    <SortHeader field="status" label="Status" />
                    {canEdit && (
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredDepartments.map((dept) => {
                    const head = dept.headId ? getEmployeeById(dept.headId) : null;
                    const parent = dept.parentId ? getDeptById(dept.parentId) : null;
                    return (
                      <tr key={dept.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                              {dept.code.substring(0, 2)}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{dept.name}</p>
                              {parent && (
                                <p className="text-xs text-gray-400">under {parent.name}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-mono text-xs px-2 py-1 bg-gray-100 rounded-md text-gray-600">
                            {dept.code}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          {head ? (
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold">
                                {head.avatar}
                              </div>
                              <span className="text-sm text-gray-700">{head.name}</span>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 italic">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <AvatarGroup employeeIds={dept.employees} max={3} />
                            <span className="text-xs text-gray-500 font-medium">{dept.employees.length}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-gray-700 font-medium">
                          {formatCurrency(dept.budget)}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600">
                            <Icon d={Icons.mapPin} className="w-3.5 h-3.5 text-gray-400" />
                            {dept.location}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={dept.status} />
                        </td>
                        {canEdit && (
                          <td className="px-4 py-3.5">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => openViewModal(dept)}
                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="View Details"
                              >
                                <Icon d={Icons.eye} className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openAssignModal(dept)}
                                className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                                title="Assign Employees"
                              >
                                <Icon d={Icons.userPlus} className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openEditModal(dept)}
                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Icon d={Icons.edit} className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openDeleteModal(dept)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <Icon d={Icons.trash} className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
              Showing {filteredDepartments.length} of {departments.length} departments
            </div>
          </div>
        ) : viewMode === "cards" ? (
          /* Cards View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDepartments.map((dept) => {
              const head = dept.headId ? getEmployeeById(dept.headId) : null;
              const parent = dept.parentId ? getDeptById(dept.parentId) : null;
              const children = getChildDepts(dept.id);
              return (
                <div
                  key={dept.id}
                  className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                        {dept.code.substring(0, 2)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{dept.name}</h3>
                        <p className="text-xs text-gray-400 font-mono">{dept.code}</p>
                      </div>
                    </div>
                    <StatusBadge status={dept.status} />
                  </div>

                  <p className="text-sm text-gray-500 line-clamp-2 mb-4">{dept.description}</p>

                  {parent && (
                    <div className="text-xs text-gray-400 mb-3">
                      Parent: <span className="text-gray-600 font-medium">{parent.name}</span>
                    </div>
                  )}

                  {children.length > 0 && (
                    <div className="text-xs text-gray-400 mb-3">
                      Sub-departments:{" "}
                      <span className="text-gray-600 font-medium">
                        {children.map((c) => c.name).join(", ")}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-lg font-bold text-gray-900">{dept.employees.length}</p>
                      <p className="text-xs text-gray-500">Employees</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-lg font-bold text-gray-900">{formatCurrency(dept.budget)}</p>
                      <p className="text-xs text-gray-500">Budget</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <Icon d={Icons.mapPin} className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs text-gray-500">{dept.location}</span>
                  </div>

                  {head && (
                    <div className="flex items-center gap-2 mb-4 p-2.5 bg-indigo-50 rounded-xl">
                      <div className="w-8 h-8 rounded-full bg-indigo-200 text-indigo-700 flex items-center justify-center text-xs font-semibold">
                        {head.avatar}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-900">{head.name}</p>
                        <p className="text-xs text-gray-500">Department Head</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <AvatarGroup employeeIds={dept.employees} max={4} />
                    {canEdit && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openViewModal(dept)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Icon d={Icons.eye} className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openAssignModal(dept)}
                          className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                        >
                          <Icon d={Icons.userPlus} className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(dept)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Icon d={Icons.edit} className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(dept)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Icon d={Icons.trash} className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Hierarchy View */
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 px-2">Organizational Hierarchy</h3>
            <div className="space-y-1">
              {rootDepartments
                .filter((d) => filteredDepartments.some((fd) => fd.id === d.id))
                .map((dept) => (
                  <HierarchyNode key={dept.id} dept={dept} />
                ))}
            </div>
          </div>
        )}

        {/* Department-wise Reporting */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Department-wise Report</h3>
          <div className="space-y-3">
            {departments
              .filter((d) => d.parentId === null)
              .map((dept) => {
                const children = getChildDepts(dept.id);
                const allEmployees = new Set([
                  ...dept.employees,
                  ...children.flatMap((c) => c.employees),
                ]);
                const totalBudget = dept.budget + children.reduce((s, c) => s + c.budget, 0);
                const maxBudget = Math.max(
                  ...departments.filter((d) => d.parentId === null).map((d) => {
                    const ch = getChildDepts(d.id);
                    return d.budget + ch.reduce((s, c) => s + c.budget, 0);
                  })
                );
                const pct = maxBudget > 0 ? (totalBudget / maxBudget) * 100 : 0;

                return (
                  <div key={dept.id} className="flex items-center gap-4">
                    <div className="w-32 text-sm font-medium text-gray-700 truncate">{dept.name}</div>
                    <div className="flex-1">
                      <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                          style={{ width: `${Math.max(pct, 10)}%` }}
                        >
                          <span className="text-xs text-white font-medium">{formatCurrency(totalBudget)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-24 text-right">
                      <span className="text-xs text-gray-500">
                        {allEmployees.size} members{children.length > 0 ? ` (${children.length + 1} teams)` : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </main>

      {/* ── Modals ──────────────────────────────────────────────────────────────── */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={closeModal} />
          <div
            className={`relative bg-white rounded-2xl shadow-2xl w-full ${
              modalMode === "delete" ? "max-w-md" : modalMode === "view" ? "max-w-2xl" : "max-w-xl"
            } max-h-[90vh] overflow-y-auto`}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold text-gray-900">
                {modalMode === "add"
                  ? "Create Department"
                  : modalMode === "edit"
                  ? "Edit Department"
                  : modalMode === "view"
                  ? "Department Details"
                  : modalMode === "assign"
                  ? "Assign Employees"
                  : "Delete Department"}
              </h2>
              <button
                onClick={closeModal}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Icon d={Icons.close} className="w-5 h-5" />
              </button>
            </div>

            {/* Delete Confirmation */}
            {modalMode === "delete" && selectedDept && (
              <div className="p-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
                    <Icon d={Icons.warning} className="w-7 h-7 text-red-600" />
                  </div>
                </div>
                <p className="text-center text-gray-700 mb-2">
                  Are you sure you want to delete <strong>{selectedDept.name}</strong>?
                </p>
                <p className="text-center text-sm text-gray-500 mb-1">
                  This department has <strong>{selectedDept.employees.length}</strong> employee(s).
                </p>
                {getChildDepts(selectedDept.id).length > 0 && (
                  <p className="text-center text-sm text-amber-600 mb-1">
                    {getChildDepts(selectedDept.id).length} sub-department(s) will be reassigned to the parent.
                  </p>
                )}
                <p className="text-center text-xs text-gray-400 mb-6">This action cannot be undone.</p>
                <div className="flex gap-3">
                  <button
                    onClick={closeModal}
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
                  >
                    Delete Department
                  </button>
                </div>
              </div>
            )}

            {/* View Details */}
            {modalMode === "view" && selectedDept && (
              <div className="p-6 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg">
                    {selectedDept.code.substring(0, 2)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedDept.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-gray-400 font-mono">{selectedDept.code}</span>
                      <StatusBadge status={selectedDept.status} />
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600">{selectedDept.description}</p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon d={Icons.currency} className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-500">Budget</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(selectedDept.budget)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon d={Icons.mapPin} className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-500">Location</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900">{selectedDept.location}</p>
                  </div>
                </div>

                {selectedDept.parentId && (
                  <div className="bg-indigo-50 rounded-xl p-4">
                    <p className="text-xs text-indigo-600 mb-1">Parent Department</p>
                    <p className="font-medium text-indigo-900">
                      {getDeptById(selectedDept.parentId)?.name || "Unknown"}
                    </p>
                  </div>
                )}

                {(() => {
                  const children = getChildDepts(selectedDept.id);
                  if (children.length === 0) return null;
                  return (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Sub-departments</h4>
                      <div className="flex flex-wrap gap-2">
                        {children.map((c) => (
                          <span
                            key={c.id}
                            className="px-3 py-1.5 bg-gray-100 rounded-lg text-sm text-gray-700 font-medium"
                          >
                            {c.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Department Head */}
                {selectedDept.headId && (() => {
                  const head = getEmployeeById(selectedDept.headId);
                  if (!head) return null;
                  return (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Department Head</h4>
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 rounded-full bg-indigo-200 text-indigo-700 flex items-center justify-center font-bold text-sm">
                          {head.avatar}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{head.name}</p>
                          <p className="text-xs text-gray-500">{head.email}</p>
                        </div>
                        <span className="ml-auto text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full font-medium">
                          {head.role}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Employees */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Team Members ({selectedDept.employees.length})
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedDept.employees.map((empId) => {
                      const emp = getEmployeeById(empId);
                      if (!emp) return null;
                      return (
                        <div key={empId} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold">
                            {emp.avatar}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                            <p className="text-xs text-gray-500">{emp.email}</p>
                          </div>
                          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                            {emp.role}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="text-xs text-gray-400 pt-2 border-t border-gray-100">
                  Created: {selectedDept.createdAt}
                </div>
              </div>
            )}

            {/* Assign Employees Modal */}
            {modalMode === "assign" && selectedDept && (
              <div className="p-6">
                <p className="text-sm text-gray-500 mb-4">
                  Select employees to assign to <strong>{selectedDept.name}</strong>
                </p>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {employees.map((emp) => {
                    const isAssigned = formData.employees.includes(emp.id);
                    return (
                      <label
                        key={emp.id}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                          isAssigned ? "bg-indigo-50 border border-indigo-200" : "bg-gray-50 border border-transparent hover:bg-gray-100"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isAssigned}
                          onChange={() => toggleEmployeeAssignment(emp.id)}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold">
                          {emp.avatar}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                          <p className="text-xs text-gray-500">{emp.email}</p>
                        </div>
                        <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-600 rounded-full">
                          {emp.role}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex gap-3 mt-5 pt-4 border-t border-gray-100">
                  <button
                    onClick={closeModal}
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAssignSubmit}
                    className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Assign {formData.employees.length} Employee{formData.employees.length !== 1 ? "s" : ""}
                  </button>
                </div>
              </div>
            )}

            {/* Add / Edit Form */}
            {(modalMode === "add" || modalMode === "edit") && (
              <div className="p-6 space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                      formErrors.name ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                    placeholder="e.g. Engineering"
                  />
                  {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
                </div>

                {/* Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department Code *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono ${
                      formErrors.code ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                    placeholder="e.g. ENG"
                  />
                  {formErrors.code && <p className="text-xs text-red-500 mt-1">{formErrors.code}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                    rows={3}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none ${
                      formErrors.description ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                    placeholder="Brief description of the department..."
                  />
                  {formErrors.description && <p className="text-xs text-red-500 mt-1">{formErrors.description}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Parent Department */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Parent Department</label>
                    <select
                      value={formData.parentId || ""}
                      onChange={(e) => setFormData((p) => ({ ...p, parentId: e.target.value || null }))}
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                    >
                      <option value="">None (Top-level)</option>
                      {departments
                        .filter((d) => d.id !== selectedDept?.id)
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Department Head */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department Head</label>
                    <select
                      value={formData.headId || ""}
                      onChange={(e) => setFormData((p) => ({ ...p, headId: e.target.value || null }))}
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                    >
                      <option value="">Unassigned</option>
                      {employees.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Budget */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Budget (INR) *</label>
                    <input
                      type="number"
                      value={formData.budget}
                      onChange={(e) => setFormData((p) => ({ ...p, budget: Number(e.target.value) }))}
                      className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                        formErrors.budget ? "border-red-300 bg-red-50" : "border-gray-200"
                      }`}
                      placeholder="0"
                      min={0}
                    />
                    {formErrors.budget && <p className="text-xs text-red-500 mt-1">{formErrors.budget}</p>}
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, status: e.target.value as Department["status"] }))
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Restructuring">Restructuring</option>
                    </select>
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                      formErrors.location ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                    placeholder="e.g. Bangalore - Tower A"
                  />
                  {formErrors.location && <p className="text-xs text-red-500 mt-1">{formErrors.location}</p>}
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  <button
                    onClick={closeModal}
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    {modalMode === "add" ? "Create Department" : "Save Changes"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
