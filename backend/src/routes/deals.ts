import { Router } from "express";
import { z } from "zod";
import {
  convertLeadToDeal,
  moveDealStage,
} from "../services/deals.js";
import {
  getDeal,
  listDeals,
  listStages,
} from "../repositories/entities.js";
import { HttpError } from "../middleware/errors.js";

export const dealsRouter = Router();
export const stagesRouter = Router();

stagesRouter.get("/", async (_req, res, next) => {
  try {
    res.json({ stages: await listStages() });
  } catch (err) {
    next(err);
  }
});

dealsRouter.get("/", async (req, res, next) => {
  try {
    const stage = z.string().uuid().optional().parse(req.query.stage_id);
    res.json({ deals: await listDeals(stage) });
  } catch (err) {
    next(err);
  }
});

dealsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const deal = await getDeal(id);
    if (!deal) throw new HttpError(404, "Deal not found");
    res.json({ deal });
  } catch (err) {
    next(err);
  }
});

/** POST /api/deals/:id/stage — move deal to a new stage. */
const stageBody = z.object({ stage_id: z.string().uuid() });
dealsRouter.post("/:id/stage", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const body = stageBody.parse(req.body);
    res.json({ deal: await moveDealStage(id, body.stage_id) });
  } catch (err) {
    next(err);
  }
});

/** POST /api/leads/:id/convert — convert lead to deal. */
const convertSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  value: z.number().min(0).optional(),
  owner_id: z.string().uuid().nullable().optional(),
});
export const convertRouter = Router();
convertRouter.post("/:id/convert", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const body = convertSchema.parse(req.body ?? {});
    const result = await convertLeadToDeal(id, {
      title: body.title,
      value: body.value,
      ownerId: body.owner_id,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});