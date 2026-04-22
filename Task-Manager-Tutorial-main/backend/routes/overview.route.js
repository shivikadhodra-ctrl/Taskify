import express from "express"
import { adminOnly, verifyToken } from "../utils/verifyUser.js"
import {
  getOverviewStats,
  getOverviewAnalytics,
  getOverviewTasks,
} from "../controller/overview.controller.js"

const router = express.Router()

// All overview routes are admin-only and need a valid JWT
router.get("/stats",     verifyToken, adminOnly, getOverviewStats)
router.get("/analytics", verifyToken, adminOnly, getOverviewAnalytics)
router.get("/tasks",     verifyToken, adminOnly, getOverviewTasks)

export default router