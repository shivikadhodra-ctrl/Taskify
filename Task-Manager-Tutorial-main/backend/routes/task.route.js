import express from "express"
import { adminOnly, verifyToken } from "../utils/verifyUser.js"
import {
  createTask,
  deleteTask,
  getDashboardData,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskChecklist,
  updateTaskStatus,
  updateTaskStatusAndOrder,
  userDashboardData,
} from "../controller/task.controller.js"

const router = express.Router()

/* ---- CREATE ---- */
router.post("/create", verifyToken, adminOnly, createTask)

/* ---- READ ---- */
router.get("/", verifyToken, getTasks)
router.get("/dashboard-data",      verifyToken, adminOnly, getDashboardData)
router.get("/user-dashboard-data", verifyToken, userDashboardData)
router.get("/:id", verifyToken, getTaskById)

/* ---- UPDATE ---- */
// ✅ CRITICAL: specific routes MUST come before /:id wildcard
router.put("/update-status", verifyToken, adminOnly, updateTaskStatusAndOrder)
router.put("/:id",           verifyToken, updateTask)
router.put("/:id/status",    verifyToken, updateTaskStatus)
router.put("/:id/todo",      verifyToken, updateTaskChecklist)

/* ---- DELETE ---- */
router.delete("/:id", verifyToken, adminOnly, deleteTask)

export default router