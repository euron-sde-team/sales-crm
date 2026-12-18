import { Router } from "express";
import { leadsRouter } from "./leads.js";

export const apiRouter = Router();

apiRouter.get("/ping", (_req, res) => {
  res.json({ message: "pong" });
});

apiRouter.use("/leads", leadsRouter);