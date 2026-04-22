import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import { useNavigate } from "react-router-dom"
import axiosInstance from "../../utils/axiosInstance"
import toast from "react-hot-toast"

import { CSS } from "@dnd-kit/utilities"
import {
  DndContext,
  useDroppable,
  closestCenter,
  useDraggable,
} from "@dnd-kit/core"

import TaskCard from "../../components/TaskCard"

const COLUMNS = [
  { id: "todo",        title: "Todo" },
  { id: "in-progress", title: "In Progress" },
  { id: "done",        title: "Done" },
]

const ManageTasks = () => {
  const [tasks, setTasks] = useState({
    todo: [],
    "in-progress": [],
    done: [],
  })
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  /* ================= FETCH ================= */
  const getAllTasks = async () => {
    setLoading(true)
    try {
      const res  = await axiosInstance.get("/tasks")
      const data = res.data.tasks || []

      const grouped = { todo: [], "in-progress": [], done: [] }

      data.forEach((task) => {
        if (grouped[task.status]) {
          grouped[task.status].push(task)
        }
      })

      setTasks(grouped)
    } catch (err) {
      console.error(err)
      toast.error("Failed to load tasks")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getAllTasks()
  }, [])

  /* ================= DRAG END ================= */
  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!over) return

    const taskId    = active.id
    const newStatus = over.id

    let sourceColumn = null
    let task = null

    for (const key in tasks) {
      const found = tasks[key].find((t) => t._id === taskId)
      if (found) {
        sourceColumn = key
        task = found
        break
      }
    }

    if (!sourceColumn || !task) return
    if (sourceColumn === newStatus) return

    // Optimistic update
    const updatedSource = tasks[sourceColumn].filter((t) => t._id !== taskId)
    const updatedDest   = [...tasks[newStatus], { ...task, status: newStatus }]

    setTasks({
      ...tasks,
      [sourceColumn]: updatedSource,
      [newStatus]: updatedDest,
    })

    try {
      await axiosInstance.put("/tasks/update-status", {
        taskId,
        status: newStatus,
        order: updatedDest.length - 1,
      })
      toast.success("Task moved!")
    } catch (err) {
      toast.error("Failed to move task")
      getAllTasks() // rollback
    }
  }

  /* ================= CLICK ================= */
  const handleClick = (task) => {
    navigate("/admin/create-task", {
      state: { taskId: task._id },
    })
  }

  if (loading) {
    return (
      <DashboardLayout activeMenu="Manage Task">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500 text-sm">Loading tasks...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeMenu="Manage Task">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-gray-800">Kanban Board</h1>
          <button
            onClick={() => navigate("/admin/create-task")}
            className="bg-primary text-white text-sm px-4 py-2 rounded-lg hover:opacity-90 transition"
          >
            + New Task
          </button>
        </div>

        {/* Board */}
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {COLUMNS.map((col) => (
              <Column key={col.id} id={col.id} title={col.title} count={tasks[col.id].length}>
                {tasks[col.id].map((item) => (
                  <TaskWrapper
                    key={item._id}
                    item={item}
                    handleClick={handleClick}
                  />
                ))}
              </Column>
            ))}
          </div>
        </DndContext>
      </div>
    </DashboardLayout>
  )
}

/* ================= COLUMN ================= */
const Column = ({ id, title, count, children }) => {
  const { setNodeRef, isOver } = useDroppable({ id })

  const headerColors = {
    "todo":        "bg-yellow-400",
    "in-progress": "bg-blue-400",
    "done":        "bg-green-400",
  }

  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl min-h-[400px] flex flex-col transition-colors duration-150 ${
        isOver ? "bg-blue-50 ring-2 ring-blue-300" : "bg-gray-100"
      }`}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${headerColors[id] || "bg-gray-400"}`}
          />
          <h2 className="font-semibold text-gray-700 text-sm">{title}</h2>
        </div>
        <span className="text-xs font-medium bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
          {count}
        </span>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-3 p-3 flex-1">
        {children}

        {count === 0 && (
          <div className="flex items-center justify-center flex-1 text-gray-400 text-sm">
            No tasks
          </div>
        )}
      </div>
    </div>
  )
}

/* ================= DRAGGABLE TASK WRAPPER ================= */
const TaskWrapper = ({ item, handleClick }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: item._id })

  const style = {
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    opacity:   isDragging ? 0.45 : 1,
    zIndex:    isDragging ? 999  : "auto",
    cursor:    isDragging ? "grabbing" : "grab",
  }

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <TaskCard
        {...item}
        onClick={() => handleClick(item)}
      />
    </div>
  )
}

export default ManageTasks