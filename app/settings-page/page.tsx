"use client";

import { useState, useCallback, useMemo } from "react";

// ========================
// TypeScript Types
// ========================

type UserRole = "Admin" | "HR" | "Employee";

type SettingCategory =
  | "General"
  | "Notifications"
  | "Security"
  | "Appearance"
  | "Integrations"
  | "Access Control";

type SettingType = "toggle" | "select" | "text" | "number" | "roles";

interface SettingOption {
  label: string;
  value: string;
}

interface Setting {
  id: string;
  name: string;
  description: string;
  category: SettingCategory;
  type: SettingType;
  value: string | boolean | number;
  options?: SettingOption[];
  roles?: UserRole[];
  requiredRole: UserRole;
  lastModified: string;
  modifiedBy: string;
}

interface AuditLogEntry {
  id: string;
  settingId: string;
  settingName: string;
  oldValue: string;
  newValue: string;
  changedBy: string;
  changedAt: string;
}

// ========================
// Mock Data
// ========================

const CATEGORIES: SettingCategory[] = [
  "General",
  "Notifications",
  "Security",
  "Appearance",
  "Integrations",
  "Access Control",
];

const ROLES: UserRole[] = ["Admin", "HR", "Employee"];

const initialSettings: Setting[] = [
  {
    id: "s1",
    name: "Company Name",
    description: "The display name of your organization across the platform",
    category: "General",
    type: "text",
    value: "Zertain Technologies",
    requiredRole: "Admin",
    lastModified: "2026-02-10",
    modifiedBy: "Admin User",
  },
  {
    id: "s2",
    name: "Default Working Hours",
    description:
      "Standard number of working hours per day for attendance tracking",
    category: "General",
    type: "number",
    value: 8,
    requiredRole: "Admin",
    lastModified: "2026-02-08",
    modifiedBy: "Admin User",
  },
  {
    id: "s3",
    name: "Email Notifications",
    description:
      "Send email alerts for leave requests, approvals, and system updates",
    category: "Notifications",
    type: "toggle",
    value: true,
    requiredRole: "HR",
    lastModified: "2026-02-12",
    modifiedBy: "HR Manager",
  },
  {
    id: "s4",
    name: "Leave Approval Notifications",
    description:
      "Notify employees when their leave requests are approved or rejected",
    category: "Notifications",
    type: "toggle",
    value: true,
    requiredRole: "HR",
    lastModified: "2026-02-11",
    modifiedBy: "HR Manager",
  },
  {
    id: "s5",
    name: "Two-Factor Authentication",
    description: "Require 2FA for all user logins to enhance account security",
    category: "Security",
    type: "toggle",
    value: false,
    requiredRole: "Admin",
    lastModified: "2026-01-28",
    modifiedBy: "Admin User",
  },
  {
    id: "s6",
    name: "Session Timeout (minutes)",
    description:
      "Automatically log out inactive users after the specified duration",
    category: "Security",
    type: "number",
    value: 30,
    requiredRole: "Admin",
    lastModified: "2026-02-05",
    modifiedBy: "Admin User",
  },
  {
    id: "s7",
    name: "Theme Mode",
    description: "Set the default visual theme for all users",
    category: "Appearance",
    type: "select",
    value: "light",
    options: [
      { label: "Light", value: "light" },
      { label: "Dark", value: "dark" },
      { label: "System", value: "system" },
    ],
    requiredRole: "Employee",
    lastModified: "2026-02-14",
    modifiedBy: "Admin User",
  },
  {
    id: "s8",
    name: "Date Format",
    description: "Default date display format across the application",
    category: "Appearance",
    type: "select",
    value: "YYYY-MM-DD",
    options: [
      { label: "YYYY-MM-DD", value: "YYYY-MM-DD" },
      { label: "DD/MM/YYYY", value: "DD/MM/YYYY" },
      { label: "MM/DD/YYYY", value: "MM/DD/YYYY" },
    ],
    requiredRole: "HR",
    lastModified: "2026-02-09",
    modifiedBy: "HR Manager",
  },
  {
    id: "s9",
    name: "Slack Integration",
    description:
      "Enable Slack notifications for leave requests and announcements",
    category: "Integrations",
    type: "toggle",
    value: false,
    requiredRole: "Admin",
    lastModified: "2026-01-20",
    modifiedBy: "Admin User",
  },
  {
    id: "s10",
    name: "Employee Self-Service",
    description:
      "Allow employees to update their personal profile information",
    category: "Access Control",
    type: "toggle",
    value: true,
    requiredRole: "Admin",
    lastModified: "2026-02-01",
    modifiedBy: "Admin User",
  },
  {
    id: "s11",
    name: "Leave Request Roles",
    description: "Roles permitted to submit leave requests",
    category: "Access Control",
    type: "roles",
    value: "",
    roles: ["HR", "Employee"],
    requiredRole: "Admin",
    lastModified: "2026-02-03",
    modifiedBy: "Admin User",
  },
  {
    id: "s12",
    name: "Password Minimum Length",
    description: "Minimum number of characters required for user passwords",
    category: "Security",
    type: "number",
    value: 8,
    requiredRole: "Admin",
    lastModified: "2026-02-06",
    modifiedBy: "Admin User",
  },
];

const initialAuditLog: AuditLogEntry[] = [
  {
    id: "a1",
    settingId: "s3",
    settingName: "Email Notifications",
    oldValue: "Disabled",
    newValue: "Enabled",
    changedBy: "HR Manager",
    changedAt: "2026-02-12 09:30",
  },
  {
    id: "a2",
    settingId: "s7",
    settingName: "Theme Mode",
    oldValue: "dark",
    newValue: "light",
    changedBy: "Admin User",
    changedAt: "2026-02-14 14:15",
  },
  {
    id: "a3",
    settingId: "s6",
    settingName: "Session Timeout (minutes)",
    oldValue: "60",
    newValue: "30",
    changedBy: "Admin User",
    changedAt: "2026-02-05 11:00",
  },
  {
    id: "a4",
    settingId: "s10",
    settingName: "Employee Self-Service",
    oldValue: "Disabled",
    newValue: "Enabled",
    changedBy: "Admin User",
    changedAt: "2026-02-01 16:45",
  },
];

// ========================
// Icon Components
// ========================

function IconSettings({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.212-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
      />
    </svg>
  );
}

function IconSearch({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
      />
    </svg>
  );
}

function IconX({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18 18 6M6 6l12 12"
      />
    </svg>
  );
}

function IconEdit({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
      />
    </svg>
  );
}

function IconPlus({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4.5v15m7.5-7.5h-15"
      />
    </svg>
  );
}

function IconClock({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      />
    </svg>
  );
}

function IconShield({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
      />
    </svg>
  );
}

function IconBell({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
      />
    </svg>
  );
}

function IconPalette({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z"
      />
    </svg>
  );
}

function IconPuzzle({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 0 1-.657.643 48.39 48.39 0 0 1-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 0 1-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 0 0-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 0 1-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 0 0 .657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 0 1-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 0 0 5.427-.63 48.05 48.05 0 0 0 .582-4.717.532.532 0 0 0-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.96.401v0a.656.656 0 0 0 .657-.663 48.422 48.422 0 0 0-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 0 1-.61-.58v0Z"
      />
    </svg>
  );
}

function IconLock({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
      />
    </svg>
  );
}

function IconTrash({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
      />
    </svg>
  );
}

function IconCheck({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m4.5 12.75 6 6 9-13.5"
      />
    </svg>
  );
}

// ========================
// Category Icon Mapper
// ========================

function CategoryIcon({
  category,
  className = "w-5 h-5",
}: {
  category: SettingCategory;
  className?: string;
}) {
  switch (category) {
    case "General":
      return <IconSettings className={className} />;
    case "Notifications":
      return <IconBell className={className} />;
    case "Security":
      return <IconShield className={className} />;
    case "Appearance":
      return <IconPalette className={className} />;
    case "Integrations":
      return <IconPuzzle className={className} />;
    case "Access Control":
      return <IconLock className={className} />;
    default:
      return <IconSettings className={className} />;
  }
}

const categoryColors: Record<SettingCategory, string> = {
  General: "bg-blue-50 text-blue-600 border-blue-200",
  Notifications: "bg-amber-50 text-amber-600 border-amber-200",
  Security: "bg-red-50 text-red-600 border-red-200",
  Appearance: "bg-purple-50 text-purple-600 border-purple-200",
  Integrations: "bg-emerald-50 text-emerald-600 border-emerald-200",
  "Access Control": "bg-indigo-50 text-indigo-600 border-indigo-200",
};

const categoryBgActive: Record<SettingCategory, string> = {
  General: "bg-blue-600 text-white",
  Notifications: "bg-amber-600 text-white",
  Security: "bg-red-600 text-white",
  Appearance: "bg-purple-600 text-white",
  Integrations: "bg-emerald-600 text-white",
  "Access Control": "bg-indigo-600 text-white",
};

const roleBadgeColors: Record<UserRole, string> = {
  Admin: "bg-red-100 text-red-700 border-red-200",
  HR: "bg-blue-100 text-blue-700 border-blue-200",
  Employee: "bg-green-100 text-green-700 border-green-200",
};

// ========================
// Toggle Switch Component
// ========================

function ToggleSwitch({
  enabled,
  onChange,
  disabled = false,
}: {
  enabled: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        enabled ? "bg-blue-600" : "bg-gray-200"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// ========================
// Toast Notification
// ========================

function Toast({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}) {
  const bg =
    type === "success"
      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
      : type === "error"
        ? "bg-red-50 border-red-300 text-red-800"
        : "bg-blue-50 border-blue-300 text-blue-800";

  return (
    <div
      className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-5 py-3 rounded-lg border shadow-lg ${bg} animate-[slideIn_0.3s_ease-out]`}
    >
      {type === "success" && <IconCheck className="w-5 h-5" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 hover:opacity-70">
        <IconX className="w-4 h-4" />
      </button>
    </div>
  );
}

// ========================
// Main Settings Page
// ========================

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>(initialSettings);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(initialAuditLog);
  const [currentRole, setCurrentRole] = useState<UserRole>("Admin");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    SettingCategory | "All"
  >("All");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<Setting | null>(null);
  const [editValue, setEditValue] = useState<string | boolean | number>("");
  const [editRoles, setEditRoles] = useState<UserRole[]>([]);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // New setting form
  const [newSetting, setNewSetting] = useState<{
    name: string;
    description: string;
    category: SettingCategory;
    type: SettingType;
    value: string;
    options: string;
    requiredRole: UserRole;
  }>({
    name: "",
    description: "",
    category: "General",
    type: "text",
    value: "",
    options: "",
    requiredRole: "Admin",
  });

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 3000);
    },
    []
  );

  const roleHierarchy: Record<UserRole, number> = {
    Admin: 3,
    HR: 2,
    Employee: 1,
  };

  const canEdit = useCallback(
    (setting: Setting) => {
      return roleHierarchy[currentRole] >= roleHierarchy[setting.requiredRole];
    },
    [currentRole]
  );

  const filteredSettings = useMemo(() => {
    return settings.filter((s) => {
      const matchesSearch =
        searchQuery === "" ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeCategory === "All" || s.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [settings, searchQuery, activeCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: settings.length };
    CATEGORIES.forEach((cat) => {
      counts[cat] = settings.filter((s) => s.category === cat).length;
    });
    return counts;
  }, [settings]);

  const handleOpenEdit = (setting: Setting) => {
    if (!canEdit(setting)) {
      showToast(
        `Insufficient permissions. Requires ${setting.requiredRole} role.`,
        "error"
      );
      return;
    }
    setEditingSetting(setting);
    setEditValue(setting.value);
    setEditRoles(setting.roles || []);
    setEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingSetting) return;

    const oldValue =
      editingSetting.type === "toggle"
        ? editingSetting.value
          ? "Enabled"
          : "Disabled"
        : editingSetting.type === "roles"
          ? (editingSetting.roles || []).join(", ")
          : String(editingSetting.value);

    const newValue =
      editingSetting.type === "toggle"
        ? editValue
          ? "Enabled"
          : "Disabled"
        : editingSetting.type === "roles"
          ? editRoles.join(", ")
          : String(editValue);

    setSettings((prev) =>
      prev.map((s) =>
        s.id === editingSetting.id
          ? {
              ...s,
              value: editingSetting.type === "roles" ? s.value : editValue,
              roles: editingSetting.type === "roles" ? editRoles : s.roles,
              lastModified: "2026-02-16",
              modifiedBy:
                currentRole === "Admin"
                  ? "Admin User"
                  : currentRole === "HR"
                    ? "HR Manager"
                    : "Employee User",
            }
          : s
      )
    );

    const newLog: AuditLogEntry = {
      id: `a${Date.now()}`,
      settingId: editingSetting.id,
      settingName: editingSetting.name,
      oldValue,
      newValue,
      changedBy:
        currentRole === "Admin"
          ? "Admin User"
          : currentRole === "HR"
            ? "HR Manager"
            : "Employee User",
      changedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    setAuditLog((prev) => [newLog, ...prev]);

    setEditModalOpen(false);
    setEditingSetting(null);
    showToast(`"${editingSetting.name}" updated successfully`);
  };

  const handleQuickToggle = (setting: Setting) => {
    if (!canEdit(setting)) {
      showToast(
        `Insufficient permissions. Requires ${setting.requiredRole} role.`,
        "error"
      );
      return;
    }
    if (setting.type !== "toggle") return;

    const oldVal = setting.value ? "Enabled" : "Disabled";
    const newVal = setting.value ? "Disabled" : "Enabled";

    setSettings((prev) =>
      prev.map((s) =>
        s.id === setting.id
          ? {
              ...s,
              value: !s.value,
              lastModified: "2026-02-16",
              modifiedBy:
                currentRole === "Admin"
                  ? "Admin User"
                  : currentRole === "HR"
                    ? "HR Manager"
                    : "Employee User",
            }
          : s
      )
    );

    setAuditLog((prev) => [
      {
        id: `a${Date.now()}`,
        settingId: setting.id,
        settingName: setting.name,
        oldValue: oldVal,
        newValue: newVal,
        changedBy:
          currentRole === "Admin"
            ? "Admin User"
            : currentRole === "HR"
              ? "HR Manager"
              : "Employee User",
        changedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      },
      ...prev,
    ]);

    showToast(
      `"${setting.name}" ${!setting.value ? "enabled" : "disabled"}`
    );
  };

  const handleDelete = (id: string) => {
    const setting = settings.find((s) => s.id === id);
    if (!setting) return;
    setSettings((prev) => prev.filter((s) => s.id !== id));
    setDeleteConfirmId(null);
    showToast(`"${setting.name}" deleted`);
  };

  const handleAddSetting = () => {
    if (!newSetting.name.trim() || !newSetting.description.trim()) {
      showToast("Name and description are required", "error");
      return;
    }

    const setting: Setting = {
      id: `s${Date.now()}`,
      name: newSetting.name,
      description: newSetting.description,
      category: newSetting.category,
      type: newSetting.type,
      value:
        newSetting.type === "toggle"
          ? newSetting.value === "true"
          : newSetting.type === "number"
            ? Number(newSetting.value) || 0
            : newSetting.value,
      options:
        newSetting.type === "select" && newSetting.options
          ? newSetting.options.split(",").map((o) => ({
              label: o.trim(),
              value: o.trim().toLowerCase(),
            }))
          : undefined,
      roles: newSetting.type === "roles" ? [] : undefined,
      requiredRole: newSetting.requiredRole,
      lastModified: "2026-02-16",
      modifiedBy:
        currentRole === "Admin"
          ? "Admin User"
          : currentRole === "HR"
            ? "HR Manager"
            : "Employee User",
    };

    setSettings((prev) => [...prev, setting]);
    setAddModalOpen(false);
    setNewSetting({
      name: "",
      description: "",
      category: "General",
      type: "text",
      value: "",
      options: "",
      requiredRole: "Admin",
    });
    showToast(`"${setting.name}" added successfully`);
  };

  // ========================
  // Render
  // ========================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Custom animation keyframe */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <IconSettings className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Settings
                </h1>
                <p className="text-xs text-gray-500">
                  Employee Management System
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Role Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Role:
                </span>
                <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                  {ROLES.map((role) => (
                    <button
                      key={role}
                      onClick={() => setCurrentRole(role)}
                      className={`px-3 py-1.5 text-xs font-semibold transition-all ${
                        currentRole === role
                          ? "bg-blue-600 text-white"
                          : "bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audit Log Button */}
              <button
                onClick={() => setShowAuditLog(true)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <IconClock className="w-4 h-4" />
                Audit Log
              </button>

              {/* Add Setting Button */}
              {currentRole === "Admin" && (
                <button
                  onClick={() => setAddModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <IconPlus className="w-4 h-4" />
                  Add Setting
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="relative mb-6">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search settings by name, description, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <IconX className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveCategory("All")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeCategory === "All"
                ? "bg-gray-900 text-white shadow-sm"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            All
            <span
              className={`ml-2 px-1.5 py-0.5 rounded-md text-xs ${
                activeCategory === "All"
                  ? "bg-gray-700 text-gray-300"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {categoryCounts["All"]}
            </span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeCategory === cat
                  ? categoryBgActive[cat] + " shadow-sm"
                  : `bg-white text-gray-600 border border-gray-200 hover:bg-gray-50`
              }`}
            >
              <CategoryIcon category={cat} className="w-4 h-4" />
              {cat}
              <span
                className={`px-1.5 py-0.5 rounded-md text-xs ${
                  activeCategory === cat
                    ? "bg-white/20 text-white/90"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {categoryCounts[cat]}
              </span>
            </button>
          ))}
        </div>

        {/* Settings Table */}
        {filteredSettings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <IconSettings className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No settings found</p>
            <p className="text-sm text-gray-400 mt-1">
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Setting
                  </th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Value
                  </th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Required Role
                  </th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Last Modified
                  </th>
                  <th className="text-right px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSettings.map((setting) => {
                  const editable = canEdit(setting);
                  return (
                    <tr
                      key={setting.id}
                      className={`group transition-colors ${
                        editable
                          ? "hover:bg-gray-50/50"
                          : "opacity-60"
                      }`}
                    >
                      {/* Name & Description */}
                      <td className="px-6 py-4 max-w-xs">
                        <div className="font-medium text-gray-900 text-sm">
                          {setting.name}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                          {setting.description}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${categoryColors[setting.category]}`}
                        >
                          <CategoryIcon
                            category={setting.category}
                            className="w-3.5 h-3.5"
                          />
                          {setting.category}
                        </span>
                      </td>

                      {/* Value */}
                      <td className="px-6 py-4">
                        {setting.type === "toggle" ? (
                          <ToggleSwitch
                            enabled={setting.value as boolean}
                            onChange={() => handleQuickToggle(setting)}
                            disabled={!editable}
                          />
                        ) : setting.type === "roles" ? (
                          <div className="flex flex-wrap gap-1">
                            {(setting.roles || []).map((role) => (
                              <span
                                key={role}
                                className={`px-2 py-0.5 rounded text-xs font-medium border ${roleBadgeColors[role]}`}
                              >
                                {role}
                              </span>
                            ))}
                            {(!setting.roles || setting.roles.length === 0) && (
                              <span className="text-xs text-gray-400 italic">
                                None
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-700 font-mono bg-gray-50 px-2 py-1 rounded">
                            {String(setting.value)}
                          </span>
                        )}
                      </td>

                      {/* Required Role */}
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${roleBadgeColors[setting.requiredRole]}`}
                        >
                          {setting.requiredRole}
                        </span>
                      </td>

                      {/* Last Modified */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700">
                          {setting.lastModified}
                        </div>
                        <div className="text-xs text-gray-400">
                          by {setting.modifiedBy}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(setting)}
                            disabled={!editable}
                            className={`p-2 rounded-lg transition-colors ${
                              editable
                                ? "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                                : "text-gray-300 cursor-not-allowed"
                            }`}
                            title="Edit"
                          >
                            <IconEdit />
                          </button>
                          {currentRole === "Admin" && (
                            <>
                              {deleteConfirmId === setting.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => handleDelete(setting.id)}
                                    className="px-2 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() =>
                                    setDeleteConfirmId(setting.id)
                                  }
                                  className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                  title="Delete"
                                >
                                  <IconTrash />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Table Footer */}
            <div className="px-6 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Showing {filteredSettings.length} of {settings.length} settings
              </p>
              <p className="text-xs text-gray-400">
                Logged in as{" "}
                <span className="font-semibold text-gray-600">
                  {currentRole}
                </span>
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ======================== */}
      {/* Edit Modal */}
      {/* ======================== */}
      {editModalOpen && editingSetting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setEditModalOpen(false)}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-[fadeIn_0.2s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Edit Setting
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {editingSetting.category}
                </p>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <IconX className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  {editingSetting.name}
                </label>
                <p className="text-xs text-gray-500 mb-3">
                  {editingSetting.description}
                </p>

                {editingSetting.type === "toggle" && (
                  <div className="flex items-center gap-3">
                    <ToggleSwitch
                      enabled={editValue as boolean}
                      onChange={(val) => setEditValue(val)}
                    />
                    <span className="text-sm text-gray-600">
                      {editValue ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                )}

                {editingSetting.type === "text" && (
                  <input
                    type="text"
                    value={editValue as string}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                )}

                {editingSetting.type === "number" && (
                  <input
                    type="number"
                    value={editValue as number}
                    onChange={(e) => setEditValue(Number(e.target.value))}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                )}

                {editingSetting.type === "select" &&
                  editingSetting.options && (
                    <select
                      value={editValue as string}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                      {editingSetting.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}

                {editingSetting.type === "roles" && (
                  <div className="flex flex-wrap gap-2">
                    {ROLES.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setEditRoles((prev) =>
                            prev.includes(role)
                              ? prev.filter((r) => r !== role)
                              : [...prev, role]
                          );
                        }}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                          editRoles.includes(role)
                            ? "bg-blue-50 border-blue-300 text-blue-700"
                            : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
                        }`}
                      >
                        {editRoles.includes(role) && (
                          <IconCheck className="w-3.5 h-3.5" />
                        )}
                        {role}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
              <button
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================== */}
      {/* Add Setting Modal */}
      {/* ======================== */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-[fadeIn_0.2s_ease-out] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">
                Add New Setting
              </h2>
              <button
                onClick={() => setAddModalOpen(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <IconX className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={newSetting.name}
                  onChange={(e) =>
                    setNewSetting((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Auto-Save Interval"
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  value={newSetting.description}
                  onChange={(e) =>
                    setNewSetting((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe what this setting controls"
                  rows={2}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newSetting.category}
                    onChange={(e) =>
                      setNewSetting((p) => ({
                        ...p,
                        category: e.target.value as SettingCategory,
                      }))
                    }
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    value={newSetting.type}
                    onChange={(e) =>
                      setNewSetting((p) => ({
                        ...p,
                        type: e.target.value as SettingType,
                      }))
                    }
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="toggle">Toggle</option>
                    <option value="select">Select</option>
                    <option value="roles">Roles</option>
                  </select>
                </div>
              </div>

              {newSetting.type !== "roles" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Default Value
                  </label>
                  {newSetting.type === "toggle" ? (
                    <select
                      value={newSetting.value}
                      onChange={(e) =>
                        setNewSetting((p) => ({ ...p, value: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="true">Enabled</option>
                      <option value="false">Disabled</option>
                    </select>
                  ) : (
                    <input
                      type={newSetting.type === "number" ? "number" : "text"}
                      value={newSetting.value}
                      onChange={(e) =>
                        setNewSetting((p) => ({ ...p, value: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              )}

              {newSetting.type === "select" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newSetting.options}
                    onChange={(e) =>
                      setNewSetting((p) => ({ ...p, options: e.target.value }))
                    }
                    placeholder="e.g. Option A, Option B, Option C"
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Required Role
                </label>
                <select
                  value={newSetting.requiredRole}
                  onChange={(e) =>
                    setNewSetting((p) => ({
                      ...p,
                      requiredRole: e.target.value as UserRole,
                    }))
                  }
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
              <button
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSetting}
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Add Setting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================== */}
      {/* Audit Log Sidebar */}
      {/* ======================== */}
      {showAuditLog && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          onClick={() => setShowAuditLog(false)}
        >
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md bg-white shadow-2xl animate-[slideIn_0.3s_ease-out] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <IconClock className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-bold text-gray-900">
                  Audit Log
                </h2>
              </div>
              <button
                onClick={() => setShowAuditLog(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <IconX className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-4 space-y-4">
              {auditLog.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  No changes recorded yet.
                </p>
              ) : (
                auditLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 bg-gray-50 rounded-xl border border-gray-100"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {entry.settingName}
                      </span>
                      <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                        {entry.changedAt}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded border border-red-100 font-mono">
                        {entry.oldValue}
                      </span>
                      <span className="text-gray-400">&rarr;</span>
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded border border-emerald-100 font-mono">
                        {entry.newValue}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      Changed by{" "}
                      <span className="font-medium text-gray-600">
                        {entry.changedBy}
                      </span>
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
