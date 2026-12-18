import { Router } from "express";
import { getDashboardStats } from "../services/analytics.js";

export const analyticsRouter = Router();

/** GET /api/analytics/dashboard — all dashboard metrics at once. */
analyticsRouter.get("/dashboard", async (_req, res, next) => {
  try {
    res.json({ stats: await getDashboardStats() });
  } catch (err) {
    next(err);
  }
});