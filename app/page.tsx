"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";

/* ─── Inline Icon Component ─── */
function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const props = { className, fill: "none", stroke: "currentColor", strokeWidth: 1.75, viewBox: "0 0 24 24", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "users":
      return <svg {...props}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
    case "building":
      return <svg {...props}><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><line x1="8" y1="6" x2="8" y2="6.01"/><line x1="12" y1="6" x2="12" y2="6.01"/><line x1="16" y1="6" x2="16" y2="6.01"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/></svg>;
    case "calendar":
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case "clock":
      return <svg {...props}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
    case "trendUp":
      return <svg {...props}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;
    case "trendDown":
      return <svg {...props}><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>;
    case "arrowRight":
      return <svg {...props}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>;
    case "check":
      return <svg {...props}><polyline points="20 6 9 17 4 12"/></svg>;
    case "x":
      return <svg {...props}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
    case "alertCircle":
      return <svg {...props}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
    case "userPlus":
      return <svg {...props}><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>;
    case "activity":
      return <svg {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
    case "pieChart":
      return <svg {...props}><path d="M21.21 15.89A10 10 0 118 2.83"/><path d="M22 12A10 10 0 0012 2v10z"/></svg>;
    default:
      return <svg {...props}><circle cx="12" cy="12" r="10"/></svg>;
  }
}

/* ─── Mock Data ─── */
const statsData = [
  {
    title: "Total Employees",
    value: "1,284",
    change: "+12.5%",
    changeType: "up" as const,
    subtitle: "vs last month",
    icon: "users",
    color: "blue",
    bgGradient: "from-blue-500 to-blue-600",
    lightBg: "bg-blue-50",
    textColor: "text-blue-600",
  },
  {
    title: "Departments",
    value: "24",
    change: "+2",
    changeType: "up" as const,
    subtitle: "new this quarter",
    icon: "building",
    color: "emerald",
    bgGradient: "from-emerald-500 to-emerald-600",
    lightBg: "bg-emerald-50",
    textColor: "text-emerald-600",
  },
  {
    title: "Pending Leaves",
    value: "38",
    change: "-8.3%",
    changeType: "down" as const,
    subtitle: "vs last week",
    icon: "calendar",
    color: "amber",
    bgGradient: "from-amber-500 to-orange-500",
    lightBg: "bg-amber-50",
    textColor: "text-amber-600",
  },
  {
    title: "Attendance Today",
    value: "94.2%",
    change: "+1.8%",
    changeType: "up" as const,
    subtitle: "checked in",
    icon: "clock",
    color: "violet",
    bgGradient: "from-violet-500 to-purple-600",
    lightBg: "bg-violet-50",
    textColor: "text-violet-600",
  },
];

const recentEmployees = [
  { id: 1, name: "Sarah Johnson", role: "Software Engineer", dept: "Engineering", status: "Active", avatar: "SJ", joinDate: "Feb 14, 2026" },
  { id: 2, name: "Michael Chen", role: "Product Manager", dept: "Product", status: "Active", avatar: "MC", joinDate: "Feb 12, 2026" },
  { id: 3, name: "Emily Rodriguez", role: "UX Designer", dept: "Design", status: "Active", avatar: "ER", joinDate: "Feb 10, 2026" },
  { id: 4, name: "David Kim", role: "Data Analyst", dept: "Analytics", status: "Probation", avatar: "DK", joinDate: "Feb 8, 2026" },
  { id: 5, name: "Lisa Wang", role: "HR Specialist", dept: "Human Resources", status: "Active", avatar: "LW", joinDate: "Feb 5, 2026" },
];

const pendingLeaves = [
  { id: 1, employee: "James Wilson", type: "Annual Leave", from: "Feb 20", to: "Feb 22", days: 3, reason: "Family vacation" },
  { id: 2, employee: "Anna Martinez", type: "Sick Leave", from: "Feb 18", to: "Feb 18", days: 1, reason: "Medical appointment" },
  { id: 3, employee: "Robert Taylor", type: "Annual Leave", from: "Feb 25", to: "Mar 1", days: 5, reason: "Personal travel" },
  { id: 4, employee: "Sophia Brown", type: "Work from Home", from: "Feb 19", to: "Feb 19", days: 1, reason: "Home repairs" },
];

const departmentData = [
  { name: "Engineering", count: 342, percentage: 26.6, color: "bg-blue-500" },
  { name: "Product", count: 156, percentage: 12.1, color: "bg-emerald-500" },
  { name: "Design", count: 98, percentage: 7.6, color: "bg-violet-500" },
  { name: "Marketing", count: 134, percentage: 10.4, color: "bg-amber-500" },
  { name: "Sales", count: 215, percentage: 16.7, color: "bg-rose-500" },
  { name: "Human Resources", count: 67, percentage: 5.2, color: "bg-cyan-500" },
  { name: "Finance", count: 89, percentage: 6.9, color: "bg-indigo-500" },
  { name: "Operations", count: 183, percentage: 14.3, color: "bg-teal-500" },
];

const announcements = [
  { id: 1, title: "Q1 2026 All-Hands Meeting", desc: "Company-wide meeting scheduled for March 5th at 2:00 PM EST.", date: "Feb 15", priority: "high" },
  { id: 2, title: "Updated Remote Work Policy", desc: "New hybrid work guidelines effective March 1st. Please review the updated policy.", date: "Feb 14", priority: "medium" },
  { id: 3, title: "Benefits Enrollment Open", desc: "Annual benefits enrollment is now open. Deadline: February 28th.", date: "Feb 12", priority: "high" },
];

const quickActions = [
  { label: "Add Employee", href: "/employee-record-management", icon: "userPlus", color: "bg-blue-500 hover:bg-blue-600" },
  { label: "View Attendance", href: "/attendance-tracking", icon: "activity", color: "bg-emerald-500 hover:bg-emerald-600" },
  { label: "Manage Leaves", href: "/leave-management", icon: "calendar", color: "bg-amber-500 hover:bg-amber-600" },
  { label: "View Reports", href: "/dashboard-and-analytics", icon: "pieChart", color: "bg-violet-500 hover:bg-violet-600" },
];

const attendanceWeekly = [
  { day: "Mon", present: 92, absent: 8 },
  { day: "Tue", present: 95, absent: 5 },
  { day: "Wed", present: 89, absent: 11 },
  { day: "Thu", present: 94, absent: 6 },
  { day: "Fri", present: 88, absent: 12 },
];

/* ─── Mini Bar Chart Component ─── */
function MiniBarChart({ data }: { data: typeof attendanceWeekly }) {
  const maxVal = 100;
  return (
    <div className="flex items-end justify-between gap-2 h-36 px-1">
      {data.map((d) => (
        <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex flex-col items-center gap-0.5" style={{ height: "120px" }}>
            <div className="w-full flex flex-col justify-end h-full gap-0.5">
              <div
                className="w-full bg-red-400/80 rounded-t"
                style={{ height: `${(d.absent / maxVal) * 100}%`, minHeight: d.absent > 0 ? "4px" : "0" }}
                title={`Absent: ${d.absent}%`}
              />
              <div
                className="w-full bg-blue-500 rounded-t"
                style={{ height: `${(d.present / maxVal) * 100}%` }}
                title={`Present: ${d.present}%`}
              />
            </div>
          </div>
          <span className="text-[10px] font-medium text-gray-500">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Dashboard Page ─── */
export default function DashboardPage() {
  const [leaveFilter, setLeaveFilter] = useState<"all" | "annual" | "sick" | "wfh">("all");

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const filteredLeaves = useMemo(() => {
    if (leaveFilter === "all") return pendingLeaves;
    const typeMap: Record<string, string> = {
      annual: "Annual Leave",
      sick: "Sick Leave",
      wfh: "Work from Home",
    };
    return pendingLeaves.filter((l) => l.type === typeMap[leaveFilter]);
  }, [leaveFilter]);

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">{currentDate}</p>
        </div>
        <div className="flex items-center gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md ${action.color}`}
            >
              <Icon name={action.icon} className="w-4 h-4" />
              {action.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile Quick Actions */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {quickActions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-white text-sm font-medium transition-all ${action.color}`}
          >
            <Icon name={action.icon} className="w-4 h-4" />
            {action.label}
          </Link>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        {statsData.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className={`flex items-center gap-0.5 text-xs font-semibold ${
                    stat.changeType === "up" ? "text-emerald-600" : "text-red-500"
                  }`}>
                    <Icon name={stat.changeType === "up" ? "trendUp" : "trendDown"} className="w-3.5 h-3.5" />
                    {stat.change}
                  </span>
                  <span className="text-xs text-gray-400">{stat.subtitle}</span>
                </div>
              </div>
              <div className={`${stat.lightBg} p-3 rounded-xl group-hover:scale-110 transition-transform duration-300`}>
                <Icon name={stat.icon} className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Recent Employees - Takes 2 columns */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Recent Employees</h2>
              <p className="text-sm text-gray-500 mt-0.5">Newest team members</p>
            </div>
            <Link
              href="/employee-directory"
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              View all
              <Icon name="arrowRight" className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Employee</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Department</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden md:table-cell">Join Date</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {emp.avatar}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{emp.name}</p>
                          <p className="text-xs text-gray-500">{emp.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-sm text-gray-700">{emp.dept}</span>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="text-sm text-gray-500">{emp.joinDate}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        emp.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
                      }`}>
                        {emp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Department Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Departments</h2>
              <p className="text-sm text-gray-500 mt-0.5">Employee distribution</p>
            </div>
            <Link
              href="/department-management"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Manage
            </Link>
          </div>
          <div className="p-5 space-y-3.5">
            {departmentData.map((dept) => (
              <div key={dept.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-700">{dept.name}</span>
                  <span className="text-xs text-gray-500">{dept.count} ({dept.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className={`${dept.color} h-2 rounded-full transition-all duration-700 ease-out`}
                    style={{ width: `${dept.percentage * 3}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Pending Leave Requests */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border-b border-gray-100 gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Pending Leave Requests</h2>
              <p className="text-sm text-gray-500 mt-0.5">{filteredLeaves.length} requests awaiting approval</p>
            </div>
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              {(["all", "annual", "sick", "wfh"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setLeaveFilter(filter)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    leaveFilter === filter
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {filter === "all" ? "All" : filter === "annual" ? "Annual" : filter === "sick" ? "Sick" : "WFH"}
                </button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {filteredLeaves.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-gray-500">No pending requests for this category</p>
              </div>
            ) : (
              filteredLeaves.map((leave) => (
                <div key={leave.id} className="p-5 hover:bg-gray-50/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                        {leave.employee.split(" ").map((w) => w[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{leave.employee}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            leave.type === "Annual Leave" ? "bg-blue-50 text-blue-700" :
                            leave.type === "Sick Leave" ? "bg-red-50 text-red-700" :
                            "bg-purple-50 text-purple-700"
                          }`}>
                            {leave.type}
                          </span>
                          <span className="text-xs text-gray-500">
                            {leave.from} — {leave.to} ({leave.days} day{leave.days > 1 ? "s" : ""})
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{leave.reason}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:flex-shrink-0 ml-12 sm:ml-0">
                      <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-medium transition-colors">
                        <Icon name="check" className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium transition-colors">
                        <Icon name="x" className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="p-4 border-t border-gray-100 bg-gray-50/50">
            <Link
              href="/leave-management"
              className="flex items-center justify-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              View all leave requests
              <Icon name="arrowRight" className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Weekly Attendance */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Weekly Attendance</h2>
                <p className="text-sm text-gray-500 mt-0.5">This week&apos;s overview</p>
              </div>
              <Link
                href="/attendance-tracking"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Details
              </Link>
            </div>
            <div className="p-5">
              <MiniBarChart data={attendanceWeekly} />
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" />
                  <span className="text-xs text-gray-500">Present</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-red-400" />
                  <span className="text-xs text-gray-500">Absent</span>
                </div>
              </div>
            </div>
          </div>

          {/* Announcements */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Announcements</h2>
              <p className="text-sm text-gray-500 mt-0.5">Latest updates</p>
            </div>
            <div className="divide-y divide-gray-100">
              {announcements.map((ann) => (
                <div key={ann.id} className="p-4 hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      ann.priority === "high" ? "bg-red-500" : "bg-amber-400"
                    }`} />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{ann.title}</p>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{ann.desc}</p>
                      <p className="text-[10px] text-gray-400 mt-1.5">{ann.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4 border-t border-gray-200">
        <p className="text-xs text-gray-400">
          Zertain Employee Management System &copy; {new Date().getFullYear()}. All rights reserved.
        </p>
      </div>
    </div>
  );
}
