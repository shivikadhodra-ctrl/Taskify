/*import React, { useEffect, useState } from "react"

import DashboardLayout from "../../components/DashboardLayout"
import { useNavigate } from "react-router-dom"
import axiosInstance from "../../utils/axioInstance"
import TaskStatusTabs from "../../components/TaskStatusTabs"
import { FaFileAlt } from "react-icons/fa"
import TaskCard from "../../components/TaskCard"
import toast from "react-hot-toast"

const MyTask = () => {
  const [allTasks, setAllTasks] = useState([])
  const [tabs, setTabs] = useState([
    { label: "All", count: 0 },
    { label: "Pending", count: 0 },
    { label: "In Progress", count: 0 },
    { label: "Completed", count: 0 },
  ])
  const [filterStatus, setFilterStatus] = useState("All")

  // console.log(tabs)

  const navigate = useNavigate()

  const getAllTasks = async () => {
    try {
      const response = await axiosInstance.get("/tasks", {
        params: {
          status: filterStatus === "All" ? "" : filterStatus,
        },
      })

      if (response?.data) {
        setAllTasks(response.data?.tasks?.length > 0 ? response.data.tasks : [])
      }

      const statusSummary = response.data?.statusSummary || {}

      setTabs([
        { label: "All", count: statusSummary.all || 0 },
        { label: "Pending", count: statusSummary.pendingTasks || 0 },
        { label: "In Progress", count: statusSummary.inProgressTasks || 0 },
        { label: "Completed", count: statusSummary.completedTasks || 0 },
      ])
    } catch (error) {
      console.log("Error fetching tasks: ", error)
    }
  }

  const handleClick = (taskId) => {
    navigate(`/user/task-details/${taskId}`)
  }

  useEffect(() => {
    getAllTasks(filterStatus)

    return () => {}
  }, [filterStatus])

  return (
    <DashboardLayout activeMenu={"My Tasks"}>
      <div className="my-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
          <div className="flex items-center justify-between gap-4 w-full md:w-auto ">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
              My Tasks
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <TaskStatusTabs
              tabs={tabs}
              activeTab={filterStatus}
              setActiveTab={setFilterStatus}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {allTasks?.length > 0 ? (
            allTasks?.map((item, index) => (
              <TaskCard
                key={item._id}
                title={item.title}
                description={item.description}
                priority={item.priority}
                status={item.status}
                progress={item.progress}
                createdAt={item.createdAt}
                dueDate={item.dueDate}
                assignedTo={item.assignedTo?.map(
                  (item) => item.profileImageUrl
                )}
                attachmentCount={item.attachments?.length || 0}
                completedTodoCount={item.completedTodoCount || 0}
                todoChecklist={item.todoChecklist || []}
                onClick={() => handleClick(item._id)}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-10">
              <p className="text-gray-500">
                No tasks found. Create a new task to get started.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default MyTask
*/
import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import { useNavigate } from "react-router-dom"
import axiosInstance from "../../utils/axiosInstance"
import toast from "react-hot-toast"

import { CSS } from "@dnd-kit/utilities"
import { DndContext, closestCenter, useDraggable } from "@dnd-kit/core"
import KanbanColumn from "../../components/KanbanColumn"
import TaskCard from "../../components/TaskCard"

const COLUMNS = [
  { id: "todo" },
  { id: "in-progress" },
  { id: "done" },
]

/* ─── Draggable wrapper ─────────────────────────────────────────── */
const DraggableTask = ({ item, handleClick }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: item._id })

  const style = {
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    opacity:   isDragging ? 0.45 : 1,
    zIndex:    isDragging ? 999  : "auto",
    cursor:    isDragging ? "grabbing" : "grab",
    transition: isDragging ? "none" : "opacity 0.15s ease",
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`rounded-xl ${isDragging ? "rotate-1 shadow-2xl" : ""}`}
    >
      <TaskCard
        {...item}
        onClick={() => handleClick(item)}
      />
    </div>
  )
}

/* ─── Main component ────────────────────────────────────────────── */
const MyTasks = () => {
  const [tasks, setTasks] = useState({
    todo: [],
    "in-progress": [],
    done: [],
  })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  /* ── Fetch user tasks ── */
  const fetchTasks = async () => {
    setLoading(true)
    try {
      const res  = await axiosInstance.get("/tasks")
      const data = res.data.tasks || []

      const grouped = { todo: [], "in-progress": [], done: [] }
      data.forEach((task) => {
        if (grouped[task.status]) grouped[task.status].push(task)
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
    fetchTasks()
  }, [])

  /* ── Drag end ── */
  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!over) return

    const taskId    = active.id
    const newStatus = over.id

    // Find source column & task
    let sourceColumn = null
    let task = null
    for (const key in tasks) {
      const found = tasks[key].find((t) => t._id === taskId)
      if (found) { sourceColumn = key; task = found; break }
    }

    if (!sourceColumn || !task || sourceColumn === newStatus) return

    // Optimistic update
    const updatedSource = tasks[sourceColumn].filter((t) => t._id !== taskId)
    const updatedDest   = [...tasks[newStatus], { ...task, status: newStatus }]

    setTasks({ ...tasks, [sourceColumn]: updatedSource, [newStatus]: updatedDest })

    try {
      // Uses the per-task status route accessible to assigned users
      await axiosInstance.put(`/tasks/${taskId}/status`, { status: newStatus })
      toast.success("Task moved!")
    } catch (err) {
      console.error(err)
      toast.error("Failed to update task status")
      fetchTasks() // rollback
    }
  }

  /* ── Card click → task details ── */
  const handleClick = (task) => {
    navigate(`/user/task-details/${task._id}`)
  }

  /* ── Total count ── */
  const totalCount = Object.values(tasks).reduce((s, arr) => s + arr.length, 0)

  /* ── Loading state ── */
  if (loading) {
    return (
      <DashboardLayout activeMenu="My Tasks">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-400 font-medium">Loading your tasks…</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeMenu="My Tasks">
      <div className="p-5 md:p-7">

        {/* ── Page header ── */}
        <div className="mb-7">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                My Tasks
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">
                {totalCount} task{totalCount !== 1 ? "s" : ""} assigned to you
              </p>
            </div>

            {/* Summary chips */}
            <div className="hidden md:flex items-center gap-2">
              {[
                { label: "Todo",        count: tasks.todo.length,          color: "bg-amber-100 text-amber-700" },
                { label: "In Progress", count: tasks["in-progress"].length, color: "bg-blue-100 text-blue-700" },
                { label: "Done",        count: tasks.done.length,           color: "bg-emerald-100 text-emerald-700" },
              ].map((chip) => (
                <span
                  key={chip.label}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full ${chip.color}`}
                >
                  {chip.label}: {chip.count}
                </span>
              ))}
            </div>
          </div>

          {/* Thin decorative rule */}
          <div className="mt-4 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        </div>

        {/* ── Kanban board ── */}
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                count={tasks[col.id].length}
              >
                {tasks[col.id].map((item) => (
                  <DraggableTask
                    key={item._id}
                    item={item}
                    handleClick={handleClick}
                  />
                ))}
              </KanbanColumn>
            ))}
          </div>
        </DndContext>

      </div>
    </DashboardLayout>
  )
}

export default MyTasks