import { Router } from "express";

export const apiRouter = Router();

apiRouter.get("/ping", (_req, res) => {
  res.json({ message: "pong" });
});