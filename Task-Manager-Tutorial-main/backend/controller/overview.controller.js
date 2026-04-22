import Task from "../models/task.model.js"
import mongoose from "mongoose"

// ─────────────────────────────────────────────
// Helper: compute risk level for a single task
// ─────────────────────────────────────────────
const getRiskLevel = (dueDate, status) => {
  if (status === "done") return "Safe"                    // completed tasks are always safe
  const now  = new Date()
  const due  = new Date(dueDate)
  const diff = (due - now) / (1000 * 60 * 60 * 24)      // difference in days

  if (diff < 0)  return "Overdue"   // deadline already passed
  if (diff <= 2) return "At Risk"   // deadline within next 2 days
  return "Safe"
}

// ─────────────────────────────────────────────
// GET /api/overview/stats
// Dashboard cards: Total, Completed, Pending, Overdue
// ─────────────────────────────────────────────
export const getOverviewStats = async (req, res, next) => {
  try {
    const now = new Date()

    // Count all tasks
    const totalTasks = await Task.countDocuments()

    // Count completed (status === "done")
    const completedTasks = await Task.countDocuments({ status: "done" })

    // Count pending (todo + in-progress)
    const pendingTasks = await Task.countDocuments({
      status: { $in: ["todo", "in-progress"] },
    })

    // Overdue = deadline passed AND not completed
    const overdueTasks = await Task.countDocuments({
      status: { $ne: "done" },
      dueDate: { $lt: now },
    })

    res.status(200).json({
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────
// GET /api/overview/analytics
// Charts: tasks completed per day (last 7 days) + priority distribution
// ─────────────────────────────────────────────
export const getOverviewAnalytics = async (req, res, next) => {
  try {
    // --- Completed per day (last 7 days) ---
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6) // include today = 7 days total
    sevenDaysAgo.setHours(0, 0, 0, 0)

    const completedPerDay = await Task.aggregate([
      {
        // Only tasks that are done and updated within last 7 days
        $match: {
          status: "done",
          updatedAt: { $gte: sevenDaysAgo },
        },
      },
      {
        // Group by date (YYYY-MM-DD string)
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } }, // sort oldest to newest
    ])

    // Build a full 7-day array (fill missing days with 0)
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const label = d.toISOString().split("T")[0]       // "2025-04-15"
      const found = completedPerDay.find((x) => x._id === label)
      last7Days.push({ date: label, completed: found ? found.count : 0 })
    }

    // --- Priority distribution ---
    const priorityRaw = await Task.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ])

    const priorityDistribution = ["Low", "Medium", "High"].map((p) => ({
      priority: p,
      count: priorityRaw.find((x) => x._id === p)?.count || 0,
    }))

    res.status(200).json({
      completedPerDay: last7Days,
      priorityDistribution,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────
// GET /api/overview/tasks
// Filtered task table with risk indicator
// Query params: status, priority, userId, deadline (today | overdue)
// ─────────────────────────────────────────────
export const getOverviewTasks = async (req, res, next) => {
  try {
    const { status, priority, userId, deadline } = req.query
    const now = new Date()

    const filter = {}

    // Filter by status
    if (status && status !== "all") {
      filter.status = status
    }

    // Filter by priority
    if (priority && priority !== "all") {
      filter.priority = priority
    }

    // Filter by assigned user
    if (userId && userId !== "all") {
      filter.assignedTo = new mongoose.Types.ObjectId(userId)
    }

    // Filter by deadline
    if (deadline === "today") {
      const startOfDay = new Date(now)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(now)
      endOfDay.setHours(23, 59, 59, 999)
      filter.dueDate = { $gte: startOfDay, $lte: endOfDay }
    } else if (deadline === "overdue") {
      filter.dueDate = { $lt: now }
      filter.status  = { $ne: "done" }
    }

    const tasks = await Task.find(filter)
      .sort({ updatedAt: -1 })          // latest updated first
      .populate("assignedTo", "name email profileImageUrl")
      .lean()                            // plain JS objects (faster)

    // Attach risk indicator to each task
    const tasksWithRisk = tasks.map((task) => ({
      ...task,
      riskLevel: getRiskLevel(task.dueDate, task.status),
    }))

    res.status(200).json({ tasks: tasksWithRisk })
  } catch (error) {
    next(error)
  }
}