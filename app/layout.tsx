"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import React, { useState, useCallback, useEffect, createContext, useContext, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const inter = Inter({ subsets: ["latin"] });

/* ─── Role Context ─── */
type Role = "Admin" | "HR" | "Employee";

interface RoleContextType {
  role: Role;
  setRole: (r: Role) => void;
}

const RoleContext = createContext<RoleContextType>({
  role: "Admin",
  setRole: () => {},
});

export function useRole() {
  return useContext(RoleContext);
}

/* ─── Navigation Items ─── */
const navSections = [
  {
    label: "Main",
    items: [
      { name: "Dashboard", href: "/", icon: "home" },
      { name: "Dashboard & Analytics", href: "/dashboard-and-analytics", icon: "chart" },
    ],
  },
  {
    label: "Employee",
    items: [
      { name: "Employee Directory", href: "/employee-directory", icon: "users" },
      { name: "Record Management", href: "/employee-record-management", icon: "folder" },
    ],
  },
  {
    label: "Organization",
    items: [
      { name: "Department Management", href: "/department-management", icon: "building" },
      { name: "Role-Based Access", href: "/role-based-access-control", icon: "shield" },
    ],
  },
  {
    label: "Time & Leave",
    items: [
      { name: "Leave Management", href: "/leave-management", icon: "calendar" },
      { name: "Attendance Tracking", href: "/attendance-tracking", icon: "clock" },
    ],
  },
  {
    label: "System",
    items: [
      { name: "Data Export", href: "/data-export", icon: "download" },
      { name: "Settings", href: "/settings-page", icon: "settings" },
      { name: "Responsive Design", href: "/responsive-design", icon: "monitor" },
    ],
  },
];

/* ─── Inline SVG Icons ─── */
function NavIcon({ icon, className = "w-5 h-5" }: { icon: string; className?: string }) {
  const props = { className, fill: "none", stroke: "currentColor", strokeWidth: 1.75, viewBox: "0 0 24 24", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  switch (icon) {
    case "home":
      return <svg {...props}><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
    case "chart":
      return <svg {...props}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
    case "users":
      return <svg {...props}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
    case "folder":
      return <svg {...props}><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>;
    case "building":
      return <svg {...props}><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><line x1="8" y1="6" x2="8" y2="6.01"/><line x1="12" y1="6" x2="12" y2="6.01"/><line x1="16" y1="6" x2="16" y2="6.01"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/></svg>;
    case "shield":
      return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
    case "calendar":
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case "clock":
      return <svg {...props}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
    case "download":
      return <svg {...props}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;
    case "settings":
      return <svg {...props}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>;
    case "monitor":
      return <svg {...props}><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>;
    case "menu":
      return <svg {...props}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
    case "close":
      return <svg {...props}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
    case "chevronLeft":
      return <svg {...props}><polyline points="15 18 9 12 15 6"/></svg>;
    case "chevronRight":
      return <svg {...props}><polyline points="9 18 15 12 9 6"/></svg>;
    case "bell":
      return <svg {...props}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>;
    case "search":
      return <svg {...props}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
    default:
      return <svg {...props}><circle cx="12" cy="12" r="10"/></svg>;
  }
}

/* ─── Sidebar Component ─── */
function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={
          `fixed top-0 left-0 z-50 h-screen bg-[#0f172a] text-white flex flex-col sidebar-transition scrollbar-thin overflow-y-auto ` +
          `lg:relative lg:translate-x-0 ` +
          (mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0") +
          " " +
          (collapsed ? "w-[72px]" : "w-[260px]")
        }
      >
        {/* Logo area */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/10 flex-shrink-0">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5 slide-in">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-sm">
                Z
              </div>
              <div>
                <span className="font-semibold text-sm tracking-tight">Zertain</span>
                <span className="block text-[10px] text-blue-300/80 -mt-0.5">EMS Portal</span>
              </div>
            </Link>
          )}
          {collapsed && (
            <Link href="/" className="mx-auto">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-sm">
                Z
              </div>
            </Link>
          )}
          {/* Close on mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 rounded hover:bg-white/10 transition-colors"
          >
            <NavIcon icon="close" className="w-5 h-5" />
          </button>
        </div>

        {/* Nav sections */}
        <nav className="flex-1 py-4 px-2 space-y-6 overflow-y-auto scrollbar-thin">
          {navSections.map((section) => (
            <div key={section.label}>
              {!collapsed && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {section.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        title={collapsed ? item.name : undefined}
                        className={
                          `group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ` +
                          (isActive
                            ? "bg-blue-600/90 text-white shadow-md shadow-blue-600/25"
                            : "text-slate-300 hover:bg-white/8 hover:text-white")
                        }
                      >
                        <NavIcon
                          icon={item.icon}
                          className={
                            `w-5 h-5 flex-shrink-0 transition-colors ` +
                            (isActive ? "text-white" : "text-slate-400 group-hover:text-white")
                          }
                        />
                        {!collapsed && <span className="truncate">{item.name}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Collapse toggle (desktop only) */}
        <div className="hidden lg:flex items-center justify-center py-3 border-t border-white/10 flex-shrink-0">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
          >
            <NavIcon icon={collapsed ? "chevronRight" : "chevronLeft"} className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
}

/* ─── Header Component ─── */
function Header({ onMenuClick, role, setRole }: {
  onMenuClick: () => void;
  role: Role;
  setRole: (r: Role) => void;
}) {
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notifications = [
    { id: 1, title: "Leave request approved", desc: "Your leave for Feb 20-22 has been approved", time: "5m ago", unread: true },
    { id: 2, title: "New employee onboarded", desc: "Sarah Johnson joined the Engineering team", time: "1h ago", unread: true },
    { id: 3, title: "Attendance reminder", desc: "3 employees haven't checked in today", time: "2h ago", unread: false },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <NavIcon icon="menu" className="w-5 h-5 text-gray-600" />
        </button>

        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 w-64 lg:w-80">
          <NavIcon icon="search" className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search employees, departments..."
            className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
          />
          <kbd className="hidden lg:inline-block text-[10px] font-medium text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded">
            Ctrl+K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Role Switcher */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          className="text-xs font-medium bg-gray-100 border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
        >
          <option value="Admin">Admin</option>
          <option value="HR">HR</option>
          <option value="Employee">Employee</option>
        </select>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotif(!showNotif); setShowProfile(false); }}
            className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <NavIcon icon="bell" className="w-5 h-5 text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotif && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 py-2 fade-in">
              <div className="px-4 py-2 border-b border-gray-100">
                <h3 className="font-semibold text-sm text-gray-800">Notifications</h3>
              </div>
              {notifications.map((n) => (
                <div key={n.id} className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${n.unread ? "bg-blue-50/50" : ""}`}>
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-gray-800">{n.title}</p>
                    {n.unread && <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{n.desc}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{n.time}</p>
                </div>
              ))}
              <div className="px-4 py-2 border-t border-gray-100">
                <button className="text-xs text-blue-600 font-medium hover:text-blue-700">View all notifications</button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => { setShowProfile(!showProfile); setShowNotif(false); }}
            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
              {role[0]}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-800 leading-none">
                {role === "Admin" ? "Alex Morgan" : role === "HR" ? "Jamie Lee" : "Sam Wilson"}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">{role}</p>
            </div>
          </button>
          {showProfile && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 fade-in">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">
                  {role === "Admin" ? "Alex Morgan" : role === "HR" ? "Jamie Lee" : "Sam Wilson"}
                </p>
                <p className="text-xs text-gray-500">{role.toLowerCase()}@zertain.com</p>
              </div>
              <div className="py-1">
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Your Profile</button>
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Preferences</button>
              </div>
              <div className="border-t border-gray-100 py-1">
                <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Sign Out</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/* ─── Root Layout ─── */
export default function RootLayout({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [role, setRole] = useState<Role>("Admin");

  // Close mobile sidebar on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[class*="relative"]')) {
        // handled by individual dropdowns
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return (
    <html lang="en">
      <body className={inter.className}>
        <RoleContext.Provider value={{ role, setRole }}>
          <div className="flex h-screen overflow-hidden">
            <Sidebar
              collapsed={sidebarCollapsed}
              setCollapsed={setSidebarCollapsed}
              mobileOpen={mobileOpen}
              setMobileOpen={setMobileOpen}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header
                onMenuClick={() => setMobileOpen(true)}
                role={role}
                setRole={setRole}
              />
              <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-gray-50">
                {children}
              </main>
            </div>
          </div>
        </RoleContext.Provider>
      </body>
    </html>
  );
}
