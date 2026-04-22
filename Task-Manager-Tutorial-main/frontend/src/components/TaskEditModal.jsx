import React, { useState, useEffect } from "react"
import axiosInstance from "../utils/axiosInstance"

// ─────────────────────────────────────────────
// TaskEditModal
// Props:
//   task      – task object to edit
//   users     – all users list (for assignee dropdown)
//   onClose   – callback to close the modal
//   onSaved   – callback after successful save (receives updated task)
// ─────────────────────────────────────────────
const TaskEditModal = ({ task, users, onClose, onSaved }) => {
  const [form, setForm] = useState({
    title:      task.title      || "",
    priority:   task.priority   || "Low",
    status:     task.status     || "todo",
    dueDate:    task.dueDate    ? task.dueDate.split("T")[0] : "",
    assignedTo: task.assignedTo ? task.assignedTo.map((u) => u._id || u) : [],
  })
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState("")

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onClose])

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  // Toggle a user in/out of assignedTo array
  const toggleUser = (userId) => {
    setForm((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(userId)
        ? prev.assignedTo.filter((id) => id !== userId)
        : [...prev.assignedTo, userId],
    }))
  }

  const handleSave = async () => {
    if (!form.title.trim()) { setError("Title is required"); return }
    if (!form.dueDate)      { setError("Due date is required"); return }

    setSaving(true)
    setError("")
    try {
      const res = await axiosInstance.put(`/tasks/${task._id}`, {
        title:      form.title,
        priority:   form.priority,
        status:     form.status,
        dueDate:    form.dueDate,
        assignedTo: form.assignedTo,
      })
      onSaved(res.data.updatedTask)
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save task")
    } finally {
      setSaving(false)
    }
  }

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 flex items-center justify-between">
          <h2 className="text-white text-lg font-bold">Edit Task</h2>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-2xl leading-none transition"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">

          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Task Title
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Priority + Status row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Priority
              </label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Deadline
            </label>
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Assign Users */}
          {users && users.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Assigned To
              </label>
              <div className="max-h-36 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
                {users.map((u) => (
                  <label
                    key={u._id}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-indigo-50 cursor-pointer transition"
                  >
                    <input
                      type="checkbox"
                      checked={form.assignedTo.includes(u._id)}
                      onChange={() => toggleUser(u._id)}
                      className="accent-indigo-600"
                    />
                    <div className="flex items-center gap-2">
                      {u.profileImageUrl ? (
                        <img
                          src={u.profileImageUrl}
                          alt={u.name}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-indigo-200 flex items-center justify-center text-xs font-bold text-indigo-700">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                      )}
                      <span className="text-sm text-gray-700">{u.name}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default TaskEditModal