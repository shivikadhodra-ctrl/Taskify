import React, { useEffect, useState, useCallback } from "react"
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axiosInstance"
import TaskEditModal from "../../components/TaskEditModal"
import moment from "moment"

// ── colour helpers ───────────────────────────────────────────────────────────
const PRIORITY_COLORS  = { Low: "#22c55e", Medium: "#f59e0b", High: "#ef4444" }
const PIE_COLORS       = ["#22c55e", "#f59e0b", "#ef4444"]

// ── tiny badge components ─────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    done:        "bg-emerald-100 text-emerald-700",
    "in-progress": "bg-blue-100 text-blue-700",
    todo:        "bg-gray-100 text-gray-600",
  }
  const label = {
    done: "Completed", "in-progress": "In Progress", todo: "Pending",
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[status] || "bg-gray-100 text-gray-500"}`}>
      {label[status] || status}
    </span>
  )
}

const RiskBadge = ({ risk }) => {
  const map = {
    Overdue:  "bg-red-100 text-red-700 border border-red-200",
    "At Risk":"bg-amber-100 text-amber-700 border border-amber-200",
    Safe:     "bg-green-100 text-green-700 border border-green-200",
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[risk] || ""}`}>
      {risk}
    </span>
  )
}

const PriorityBadge = ({ priority }) => {
  const map = {
    High:   "bg-red-100 text-red-700",
    Medium: "bg-yellow-100 text-yellow-700",
    Low:    "bg-green-100 text-green-700",
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[priority] || "bg-gray-100 text-gray-500"}`}>
      {priority}
    </span>
  )
}

// ── stat card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, accent, icon }) => (
  <div className={`bg-white rounded-2xl shadow-sm border-l-4 ${accent} p-5 flex items-center gap-4`}>
    <div className="text-3xl">{icon}</div>
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
      <p className="text-3xl font-bold text-gray-800 mt-0.5">{value}</p>
    </div>
  </div>
)

// ─────────────────────────────────────────────────────────────────────────────
// Overview Page
// ─────────────────────────────────────────────────────────────────────────────
const Overview = () => {
  // ── state ──────────────────────────────────────────────────────────────────
  const [stats,     setStats]     = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [tasks,     setTasks]     = useState([])
  const [users,     setUsers]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [editTask,  setEditTask]  = useState(null)   // task being edited

  // ── filter state ───────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    status:   "all",
    priority: "all",
    userId:   "all",
    deadline: "all",
  })

  // ── data fetchers ──────────────────────────────────────────────────────────
  const fetchStats = async () => {
    const res = await axiosInstance.get("/overview/stats")
    setStats(res.data)
  }

  const fetchAnalytics = async () => {
    const res = await axiosInstance.get("/overview/analytics")
    setAnalytics(res.data)
  }

  // Build query string from active filters and fetch tasks from backend
  const fetchTasks = useCallback(async (activeFilters = filters) => {
    const params = new URLSearchParams()
    Object.entries(activeFilters).forEach(([k, v]) => {
      if (v && v !== "all") params.append(k, v)
    })
    const res = await axiosInstance.get(`/overview/tasks?${params.toString()}`)
    setTasks(res.data.tasks)
  }, [filters])

  const fetchUsers = async () => {
    const res = await axiosInstance.get("/users")
    setUsers(res.data)
  }

  // ── initial load ───────────────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        await Promise.all([fetchStats(), fetchAnalytics(), fetchTasks(), fetchUsers()])
      } catch (e) {
        console.error("Overview load error:", e)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, []) // eslint-disable-line

  // ── filter change handler ──────────────────────────────────────────────────
  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value }
    setFilters(updated)
    fetchTasks(updated)
  }

  // ── after saving edit ──────────────────────────────────────────────────────
  const handleTaskSaved = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === updatedTask._id ? { ...t, ...updatedTask } : t))
    )
    setEditTask(null)
    fetchStats() // refresh cards in case status changed
  }

  // ── mark as urgent (sets priority to High) ─────────────────────────────────
  const markUrgent = async (task) => {
    try {
      await axiosInstance.put(`/tasks/${task._id}`, { priority: "High" })
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, priority: "High" } : t))
      )
    } catch (e) {
      console.error("Mark urgent failed:", e)
    }
  }

  // ── loading skeleton ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <DashboardLayout activeMenu="Overview">
        <div className="p-6 space-y-6 animate-pulse">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-2xl h-24" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-200 rounded-2xl h-72" />
            <div className="bg-gray-200 rounded-2xl h-72" />
          </div>
          <div className="bg-gray-200 rounded-2xl h-96" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeMenu="Overview">
      <div className="p-6 space-y-6 bg-slate-50 min-h-screen">

        {/* ── Page Header ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Overview</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {moment().format("dddd, MMMM Do YYYY")}
            </p>
          </div>
          <button
            onClick={() => { fetchStats(); fetchAnalytics(); fetchTasks() }}
            className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-xl px-4 py-2 shadow-sm transition"
          >
            ↻ Refresh
          </button>
        </div>

        {/* ── SECTION 1: Stats Cards ───────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Tasks"     value={stats?.totalTasks     ?? 0} accent="border-indigo-500" icon="📋" />
          <StatCard label="Completed"       value={stats?.completedTasks ?? 0} accent="border-emerald-500" icon="✅" />
          <StatCard label="Pending"         value={stats?.pendingTasks   ?? 0} accent="border-amber-500"  icon="⏳" />
          <StatCard label="Overdue"         value={stats?.overdueTasks   ?? 0} accent="border-red-500"    icon="🔴" />
        </div>

        {/* ── SECTION 2: Charts ───────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Completed per day – line chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              Tasks Completed (Last 7 Days)
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={analytics?.completedPerDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(d) => moment(d).format("MMM D")}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip labelFormatter={(d) => moment(d).format("MMM D, YYYY")} />
                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Priority distribution – bar chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              Priority Distribution
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics?.priorityDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="priority" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {(analytics?.priorityDistribution || []).map((entry, i) => (
                    <Cell key={i} fill={PRIORITY_COLORS[entry.priority] || "#6366f1"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── SECTION 3: Recent Tasks (top 5) ─────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            Recent Tasks
          </h2>
          <div className="space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div
                key={task._id}
                className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">{task.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Updated {moment(task.updatedAt).fromNow()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={task.status} />
                  <RiskBadge   risk={task.riskLevel} />
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">No tasks found.</p>
            )}
          </div>
        </div>

        {/* ── SECTION 4: Smart Filters ─────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            🔍 Smart Filters
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

            {/* Status filter */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All</option>
                <option value="todo">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Completed</option>
              </select>
            </div>

            {/* Priority filter */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                Priority
              </label>
              <select
                value={filters.priority}
                onChange={(e) => handleFilterChange("priority", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* User filter */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                User
              </label>
              <select
                value={filters.userId}
                onChange={(e) => handleFilterChange("userId", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Users</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Deadline filter */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                Deadline
              </label>
              <select
                value={filters.deadline}
                onChange={(e) => handleFilterChange("deadline", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All</option>
                <option value="today">Due Today</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── SECTION 5 & 6 & 7: Task Table ───────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-800">
              Task Table
              <span className="ml-2 text-xs font-normal text-gray-400">
                ({tasks.length} tasks)
              </span>
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-gray-500 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left">Task</th>
                  <th className="px-5 py-3 text-left">Assigned To</th>
                  <th className="px-5 py-3 text-left">Priority</th>
                  <th className="px-5 py-3 text-left">Deadline</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Risk</th>
                  <th className="px-5 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-slate-50 transition">

                    {/* Task name */}
                    <td className="px-5 py-3.5 font-medium text-gray-800 max-w-[200px] truncate">
                      {task.title}
                    </td>

                    {/* Assigned users */}
                    <td className="px-5 py-3.5">
                      <div className="flex -space-x-2">
                        {(task.assignedTo || []).slice(0, 3).map((u) => (
                          <div
                            key={u._id}
                            title={u.name}
                            className="w-7 h-7 rounded-full bg-indigo-200 border-2 border-white flex items-center justify-center text-xs font-bold text-indigo-700 overflow-hidden"
                          >
                            {u.profileImageUrl ? (
                              <img src={u.profileImageUrl} alt={u.name} className="w-full h-full object-cover" />
                            ) : (
                              u.name?.[0]?.toUpperCase()
                            )}
                          </div>
                        ))}
                        {(task.assignedTo || []).length > 3 && (
                          <div className="w-7 h-7 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs text-gray-600">
                            +{task.assignedTo.length - 3}
                          </div>
                        )}
                        {(task.assignedTo || []).length === 0 && (
                          <span className="text-gray-400 text-xs">Unassigned</span>
                        )}
                      </div>
                    </td>

                    {/* Priority badge */}
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={task.priority} />
                    </td>

                    {/* Deadline */}
                    <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                      {task.dueDate
                        ? moment(task.dueDate).format("MMM D, YYYY")
                        : "—"}
                    </td>

                    {/* Status badge */}
                    <td className="px-5 py-3.5">
                      <StatusBadge status={task.status} />
                    </td>

                    {/* ⚠️ Risk indicator badge */}
                    <td className="px-5 py-3.5">
                      <RiskBadge risk={task.riskLevel} />
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        {/* Edit button → opens modal */}
                        <button
                          onClick={() => setEditTask(task)}
                          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
                        >
                          Edit
                        </button>

                        {/* Mark Urgent → sets priority to High */}
                        {task.priority !== "High" && (
                          <button
                            onClick={() => markUrgent(task)}
                            className="text-xs font-medium text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition"
                          >
                            🔥 Urgent
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {tasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                      No tasks match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* ── Edit Modal ─────────────────────────────────────────────────────── */}
      {editTask && (
        <TaskEditModal
          task={editTask}
          users={users}
          onClose={() => setEditTask(null)}
          onSaved={handleTaskSaved}
        />
      )}
    </DashboardLayout>
  )
}

export default Overview