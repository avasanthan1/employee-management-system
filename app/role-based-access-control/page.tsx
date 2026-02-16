"use client";

import { useState, useMemo, createContext, useContext, ReactNode } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Role = "Admin" | "HR" | "Employee";

type Permission =
  | "view_all_employees"
  | "edit_all_employees"
  | "delete_employees"
  | "manage_departments"
  | "approve_leave"
  | "view_attendance"
  | "manage_roles"
  | "view_own_profile"
  | "request_leave"
  | "view_own_attendance"
  | "manage_payroll"
  | "view_reports";

interface RoleConfig {
  id: string;
  role: Role;
  description: string;
  permissions: Permission[];
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  avatar: string;
  status: "Active" | "Inactive";
}

interface AuditLog {
  id: string;
  user: string;
  action: string;
  target: string;
  timestamp: string;
  role: Role;
}

// ─── Permission Definitions ──────────────────────────────────────────────────

const ALL_PERMISSIONS: { key: Permission; label: string; category: string }[] = [
  { key: "view_all_employees", label: "View All Employees", category: "Employees" },
  { key: "edit_all_employees", label: "Edit All Employees", category: "Employees" },
  { key: "delete_employees", label: "Delete Employees", category: "Employees" },
  { key: "manage_departments", label: "Manage Departments", category: "Organization" },
  { key: "approve_leave", label: "Approve Leave Requests", category: "Leave" },
  { key: "view_attendance", label: "View All Attendance", category: "Attendance" },
  { key: "manage_roles", label: "Manage Roles & Permissions", category: "Administration" },
  { key: "view_own_profile", label: "View Own Profile", category: "Self-Service" },
  { key: "request_leave", label: "Request Leave", category: "Self-Service" },
  { key: "view_own_attendance", label: "View Own Attendance", category: "Self-Service" },
  { key: "manage_payroll", label: "Manage Payroll", category: "Finance" },
  { key: "view_reports", label: "View Reports", category: "Reports" },
];

const ROLE_CONFIGS: RoleConfig[] = [
  {
    id: "role-admin",
    role: "Admin",
    description: "Full system access with all permissions. Can manage users, roles, and system configuration.",
    permissions: ALL_PERMISSIONS.map((p) => p.key),
    color: "text-purple-700",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    icon: "🛡️",
  },
  {
    id: "role-hr",
    role: "HR",
    description: "Employee and leave management access. Can view/edit employee records and approve leave requests.",
    permissions: [
      "view_all_employees",
      "edit_all_employees",
      "approve_leave",
      "view_attendance",
      "view_own_profile",
      "request_leave",
      "view_own_attendance",
      "view_reports",
    ],
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    icon: "👥",
  },
  {
    id: "role-employee",
    role: "Employee",
    description: "Self-service portal access. Can view own profile, request leave, and check attendance.",
    permissions: ["view_own_profile", "request_leave", "view_own_attendance"],
    color: "text-green-700",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    icon: "👤",
  },
];

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_USERS: User[] = [
  { id: "u1", name: "Arun Kumar", email: "arun.kumar@zertain.com", role: "Admin", department: "IT", avatar: "AK", status: "Active" },
  { id: "u2", name: "Priya Sharma", email: "priya.sharma@zertain.com", role: "HR", department: "Human Resources", avatar: "PS", status: "Active" },
  { id: "u3", name: "Rahul Verma", email: "rahul.verma@zertain.com", role: "Employee", department: "Engineering", avatar: "RV", status: "Active" },
  { id: "u4", name: "Deepa Nair", email: "deepa.nair@zertain.com", role: "HR", department: "Human Resources", avatar: "DN", status: "Active" },
  { id: "u5", name: "Vikram Singh", email: "vikram.singh@zertain.com", role: "Employee", department: "Marketing", avatar: "VS", status: "Inactive" },
  { id: "u6", name: "Meera Patel", email: "meera.patel@zertain.com", role: "Employee", department: "Finance", avatar: "MP", status: "Active" },
  { id: "u7", name: "Sanjay Gupta", email: "sanjay.gupta@zertain.com", role: "Admin", department: "IT", avatar: "SG", status: "Active" },
];

const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: "a1", user: "Arun Kumar", action: "Changed role", target: "Rahul Verma → HR", timestamp: "2026-02-16 09:15", role: "Admin" },
  { id: "a2", user: "Priya Sharma", action: "Approved leave", target: "Meera Patel - 3 days", timestamp: "2026-02-16 08:45", role: "HR" },
  { id: "a3", user: "Arun Kumar", action: "Added permission", target: "HR → view_reports", timestamp: "2026-02-15 17:30", role: "Admin" },
  { id: "a4", user: "Deepa Nair", action: "Updated employee", target: "Vikram Singh - Status", timestamp: "2026-02-15 14:20", role: "HR" },
  { id: "a5", user: "Rahul Verma", action: "Requested leave", target: "Feb 20-22, 2026", timestamp: "2026-02-15 11:00", role: "Employee" },
  { id: "a6", user: "Sanjay Gupta", action: "Deleted user", target: "temp.user@zertain.com", timestamp: "2026-02-14 16:45", role: "Admin" },
];

// ─── Role Context ────────────────────────────────────────────────────────────

const RoleContext = createContext<{
  currentRole: Role;
  hasPermission: (permission: Permission) => boolean;
}>({
  currentRole: "Admin",
  hasPermission: () => false,
});

function useRole() {
  return useContext(RoleContext);
}

// ─── Sub-Components ──────────────────────────────────────────────────────────

function RoleSwitcher({
  currentRole,
  onSwitch,
}: {
  currentRole: Role;
  onSwitch: (role: Role) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🔄</span>
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Switch Role (Demo)</h2>
      </div>
      <p className="text-xs text-gray-500 mb-4">Toggle between roles to see how the UI adapts to different permission levels.</p>
      <div className="flex flex-wrap gap-3">
        {ROLE_CONFIGS.map((rc) => (
          <button
            key={rc.role}
            onClick={() => onSwitch(rc.role)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 ${
              currentRole === rc.role
                ? `${rc.bgColor} ${rc.color} ${rc.borderColor} border-2 shadow-sm ring-2 ring-offset-1 ${
                    rc.role === "Admin" ? "ring-purple-300" : rc.role === "HR" ? "ring-blue-300" : "ring-green-300"
                  }`
                : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100"
            }`}
          >
            <span className="text-lg">{rc.icon}</span>
            {rc.role}
            {currentRole === rc.role && (
              <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                rc.role === "Admin" ? "bg-purple-200 text-purple-800" : rc.role === "HR" ? "bg-blue-200 text-blue-800" : "bg-green-200 text-green-800"
              }`}>Active</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function PermissionMatrix() {
  const { currentRole, hasPermission } = useRole();
  const categories = useMemo(() => {
    const cats: Record<string, typeof ALL_PERMISSIONS> = {};
    ALL_PERMISSIONS.forEach((p) => {
      if (!cats[p.category]) cats[p.category] = [];
      cats[p.category].push(p);
    });
    return cats;
  }, []);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <span>📋</span> Permission Matrix
        </h3>
        <p className="text-xs text-gray-500 mt-1">Overview of permissions assigned to each role</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-5 py-3 font-semibold text-gray-600 w-1/3">Permission</th>
              {ROLE_CONFIGS.map((rc) => (
                <th key={rc.role} className="text-center px-4 py-3 font-semibold">
                  <span className={`inline-flex items-center gap-1.5 ${rc.color}`}>
                    {rc.icon} {rc.role}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(categories).map(([category, perms]) => (
              <>
                <tr key={`cat-${category}`}>
                  <td colSpan={4} className="px-5 py-2 bg-gray-50/60 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    {category}
                  </td>
                </tr>
                {perms.map((perm) => (
                  <tr key={perm.key} className={`border-b border-gray-50 transition-colors ${
                    hasPermission(perm.key) ? "bg-white" : "bg-gray-50/30"
                  }`}>
                    <td className="px-5 py-2.5 text-gray-700">{perm.label}</td>
                    {ROLE_CONFIGS.map((rc) => {
                      const has = rc.permissions.includes(perm.key);
                      const isCurrentRole = rc.role === currentRole;
                      return (
                        <td key={rc.role} className="text-center px-4 py-2.5">
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm ${
                            has
                              ? isCurrentRole
                                ? `${rc.bgColor} ${rc.color} font-bold ring-2 ${rc.borderColor}`
                                : "bg-green-50 text-green-600"
                              : "bg-gray-100 text-gray-300"
                          }`}>
                            {has ? "✓" : "—"}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AccessDenied({ feature }: { feature: string }) {
  const { currentRole } = useRole();
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 bg-red-50/50 rounded-xl border-2 border-dashed border-red-200">
      <span className="text-4xl mb-3">🔒</span>
      <h4 className="font-semibold text-red-700 text-lg mb-1">Access Denied</h4>
      <p className="text-sm text-red-600 text-center max-w-md">
        Your current role <span className="font-bold">({currentRole})</span> does not have permission to access <span className="font-bold">{feature}</span>.
        Switch to an authorized role using the role switcher above.
      </p>
    </div>
  );
}

function UserManagement({
  users,
  setUsers,
  searchQuery,
  filterRole,
  onEdit,
}: {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  searchQuery: string;
  filterRole: string;
  onEdit: (user: User) => void;
}) {
  const { currentRole, hasPermission } = useRole();

  const canViewAll = hasPermission("view_all_employees");
  const canEdit = hasPermission("edit_all_employees");
  const canDelete = hasPermission("delete_employees");

  if (!canViewAll) {
    // Employee can only see their own profile
    const self = users.find((u) => u.role === "Employee" && u.status === "Active");
    if (!self) return <AccessDenied feature="User Management" />;
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><span>👤</span> My Profile</h3>
        <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="w-14 h-14 rounded-full bg-green-200 text-green-800 flex items-center justify-center font-bold text-lg">
            {self.avatar}
          </div>
          <div>
            <p className="font-semibold text-gray-800">{self.name}</p>
            <p className="text-sm text-gray-500">{self.email}</p>
            <div className="flex gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">{self.role}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{self.department}</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">As an Employee, you can only view your own profile. Contact HR or Admin for changes.</p>
      </div>
    );
  }

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === "All" || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-800 flex items-center gap-2"><span>👥</span> User Management</h3>
          <p className="text-xs text-gray-500 mt-0.5">{filtered.length} user{filtered.length !== 1 ? "s" : ""} found</p>
        </div>
        {hasPermission("manage_roles") && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 font-medium">Full Access</span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-5 py-3 font-semibold text-gray-600">User</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Department</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Role</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-right px-5 py-3 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => {
              const roleConf = ROLE_CONFIGS.find((r) => r.role === user.role)!;
              return (
                <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${roleConf.bgColor} ${roleConf.color}`}>
                        {user.avatar}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{user.department}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${roleConf.bgColor} ${roleConf.color}`}>
                      {roleConf.icon} {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                      user.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${user.status === "Active" ? "bg-emerald-500" : "bg-gray-400"}`} />
                      {user.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {canEdit && (
                        <button
                          onClick={() => onEdit(user)}
                          className="text-xs px-3 py-1.5 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium transition-colors"
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setUsers((prev) => prev.filter((u) => u.id !== user.id))}
                          className="text-xs px-3 py-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 font-medium transition-colors"
                        >
                          Delete
                        </button>
                      )}
                      {!canEdit && !canDelete && (
                        <span className="text-xs text-gray-400">View only</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-gray-400">
                  No users match your search criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EditUserModal({
  user,
  onClose,
  onSave,
}: {
  user: User;
  onClose: () => void;
  onSave: (updated: User) => void;
}) {
  const { hasPermission } = useRole();
  const [form, setForm] = useState<User>({ ...user });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">Edit User</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Department</label>
            <input
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            />
          </div>
          {hasPermission("manage_roles") && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white"
              >
                <option value="Admin">Admin</option>
                <option value="HR">HR</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as "Active" | "Inactive" })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium">
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function RoleCards() {
  const { currentRole } = useRole();
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {ROLE_CONFIGS.map((rc) => (
        <div
          key={rc.role}
          className={`rounded-xl border-2 p-5 transition-all duration-200 ${
            currentRole === rc.role
              ? `${rc.bgColor} ${rc.borderColor} shadow-md`
              : "bg-white border-gray-200 opacity-60"
          }`}
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">{rc.icon}</span>
            <div>
              <h4 className={`font-bold ${rc.color}`}>{rc.role}</h4>
              <span className="text-xs text-gray-500">{rc.permissions.length} permissions</span>
            </div>
            {currentRole === rc.role && (
              <span className={`ml-auto text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                rc.role === "Admin" ? "bg-purple-200 text-purple-800" : rc.role === "HR" ? "bg-blue-200 text-blue-800" : "bg-green-200 text-green-800"
              }`}>Current</span>
            )}
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">{rc.description}</p>
          <div className="mt-3 flex flex-wrap gap-1">
            {rc.permissions.slice(0, 4).map((p) => (
              <span key={p} className="text-[10px] px-2 py-0.5 rounded-full bg-white/70 border border-gray-200 text-gray-500">
                {ALL_PERMISSIONS.find((ap) => ap.key === p)?.label}
              </span>
            ))}
            {rc.permissions.length > 4 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/70 border border-gray-200 text-gray-500">
                +{rc.permissions.length - 4} more
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function AuditLogTable() {
  const { hasPermission, currentRole } = useRole();

  if (!hasPermission("manage_roles") && !hasPermission("view_reports")) {
    return <AccessDenied feature="Audit Logs" />;
  }

  const logs = currentRole === "Admin" ? MOCK_AUDIT_LOGS : MOCK_AUDIT_LOGS.filter((l) => l.role !== "Admin");

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2"><span>📜</span> Access Audit Log</h3>
        <p className="text-xs text-gray-500 mt-0.5">Recent role and permission changes</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-5 py-2.5 font-semibold text-gray-600">Timestamp</th>
              <th className="text-left px-4 py-2.5 font-semibold text-gray-600">User</th>
              <th className="text-left px-4 py-2.5 font-semibold text-gray-600">Role</th>
              <th className="text-left px-4 py-2.5 font-semibold text-gray-600">Action</th>
              <th className="text-left px-4 py-2.5 font-semibold text-gray-600">Target</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const roleConf = ROLE_CONFIGS.find((r) => r.role === log.role)!;
              return (
                <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50/60">
                  <td className="px-5 py-2.5 text-gray-500 text-xs font-mono">{log.timestamp}</td>
                  <td className="px-4 py-2.5 text-gray-700 font-medium">{log.user}</td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${roleConf.bgColor} ${roleConf.color}`}>
                      {log.role}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-700">{log.action}</td>
                  <td className="px-4 py-2.5 text-gray-500">{log.target}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function QuickActions() {
  const { currentRole, hasPermission } = useRole();

  const actions = [
    { label: "Manage Departments", icon: "🏢", permission: "manage_departments" as Permission, color: "purple" },
    { label: "Approve Leave", icon: "✅", permission: "approve_leave" as Permission, color: "blue" },
    { label: "Manage Payroll", icon: "💰", permission: "manage_payroll" as Permission, color: "emerald" },
    { label: "View Reports", icon: "📊", permission: "view_reports" as Permission, color: "amber" },
    { label: "Request Leave", icon: "🏖️", permission: "request_leave" as Permission, color: "cyan" },
    { label: "My Attendance", icon: "⏰", permission: "view_own_attendance" as Permission, color: "indigo" },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><span>⚡</span> Quick Actions</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {actions.map((action) => {
          const allowed = hasPermission(action.permission);
          return (
            <button
              key={action.label}
              disabled={!allowed}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-center transition-all duration-200 ${
                allowed
                  ? "border-gray-200 hover:border-gray-300 hover:shadow-sm bg-white cursor-pointer"
                  : "border-gray-100 bg-gray-50/50 cursor-not-allowed opacity-40"
              }`}
            >
              <span className="text-2xl">{action.icon}</span>
              <span className={`text-xs font-medium ${allowed ? "text-gray-700" : "text-gray-400"}`}>{action.label}</span>
              {!allowed && <span className="text-[10px] text-red-400">🔒 No access</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StatsBar() {
  const { currentRole, hasPermission } = useRole();

  const stats = [
    { label: "Total Users", value: "7", visible: hasPermission("view_all_employees"), icon: "👥" },
    { label: "Active Roles", value: "3", visible: hasPermission("manage_roles"), icon: "🛡️" },
    { label: "Pending Leave", value: "4", visible: hasPermission("approve_leave") || hasPermission("request_leave"), icon: "📋" },
    { label: "Departments", value: "5", visible: hasPermission("manage_departments") || hasPermission("view_all_employees"), icon: "🏢" },
    { label: "My Permissions", value: String(ROLE_CONFIGS.find((r) => r.role === currentRole)?.permissions.length || 0), visible: true, icon: "🔑" },
  ].filter((s) => s.visible);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-3">
          <span className="text-2xl">{stat.icon}</span>
          <div>
            <p className="text-xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function RoleBasedAccessControlPage() {
  const [currentRole, setCurrentRole] = useState<Role>("Admin");
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<string>("All");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<"users" | "permissions" | "audit">("users");

  const roleConfig = ROLE_CONFIGS.find((r) => r.role === currentRole)!;

  const hasPermission = (permission: Permission): boolean => {
    return roleConfig.permissions.includes(permission);
  };

  const handleSaveUser = (updated: User) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    setEditingUser(null);
  };

  const tabs = [
    { id: "users" as const, label: "User Management", icon: "👥" },
    { id: "permissions" as const, label: "Permission Matrix", icon: "📋" },
    { id: "audit" as const, label: "Audit Log", icon: "📜" },
  ];

  return (
    <RoleContext.Provider value={{ currentRole, hasPermission }}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className={`border-b ${roleConfig.borderColor} ${roleConfig.bgColor}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{roleConfig.icon}</span>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Role-Based Access Control</h1>
                    <p className="text-sm text-gray-600">Employee Management System — Zertain</p>
                  </div>
                </div>
              </div>
              <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl ${roleConfig.bgColor} border ${roleConfig.borderColor}`}>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Logged in as</p>
                  <p className={`font-bold text-sm ${roleConfig.color}`}>{roleConfig.role} User</p>
                </div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${roleConfig.bgColor} border-2 ${roleConfig.borderColor}`}>
                  {roleConfig.icon}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Role Switcher */}
          <RoleSwitcher currentRole={currentRole} onSwitch={setCurrentRole} />

          {/* Stats */}
          <StatsBar />

          {/* Role Cards */}
          <RoleCards />

          {/* Tabs + Content */}
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              {/* Tab Navigation */}
              <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1 mb-4 shadow-sm">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeTab === tab.id
                        ? `${roleConfig.bgColor} ${roleConfig.color} shadow-sm`
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>{tab.icon}</span> {tab.label}
                  </button>
                ))}
              </div>

              {/* Search/Filter Bar (for users tab) */}
              {activeTab === "users" && hasPermission("view_all_employees") && (
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                    <input
                      type="text"
                      placeholder="Search by name, email, or department..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white shadow-sm"
                    />
                  </div>
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white shadow-sm"
                  >
                    <option value="All">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="HR">HR</option>
                    <option value="Employee">Employee</option>
                  </select>
                </div>
              )}

              {/* Tab Content */}
              {activeTab === "users" && (
                <UserManagement
                  users={users}
                  setUsers={setUsers}
                  searchQuery={searchQuery}
                  filterRole={filterRole}
                  onEdit={setEditingUser}
                />
              )}
              {activeTab === "permissions" && <PermissionMatrix />}
              {activeTab === "audit" && <AuditLogTable />}
            </div>

            {/* Sidebar - Quick Actions */}
            <div className="lg:w-80">
              <QuickActions />
            </div>
          </div>
        </div>

        {/* Edit Modal */}
        {editingUser && (
          <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} onSave={handleSaveUser} />
        )}
      </div>
    </RoleContext.Provider>
  );
}
