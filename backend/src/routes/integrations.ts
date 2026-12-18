import { Router } from "express";
import { z } from "zod";
import {
  receiveEmailReply,
  receiveWhatsAppMessage,
  sendEmail,
  sendWhatsApp,
} from "../services/providers.js";
import { draftReply, suggestNextSteps, summariseLead } from "../services/ai.js";
import { HttpError } from "../middleware/errors.js";

export const integrationsRouter = Router();

const entityQuery = z.object({
  entity_type: z.enum(["lead", "deal", "contact", "company"]).optional(),
  entity_id: z.string().uuid().optional(),
});

/** POST /api/integrations/email/send */
const emailSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(20000),
  entity_type: z.enum(["lead", "deal", "contact", "company"]).optional(),
  entity_id: z.string().uuid().optional(),
});
integrationsRouter.post("/email/send", async (req, res, next) => {
  try {
    const input = emailSchema.parse(req.body);
    const result = await sendEmail(input);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/** POST /api/integrations/email/receive — simulate/relay an inbound reply. */
const replySchema = z.object({
  from: z.string().email(),
  to: z.string().email(),
  subject: z.string().max(200),
  body: z.string().max(20000),
  entity_type: z.enum(["lead", "deal", "contact", "company"]).optional(),
  entity_id: z.string().uuid().optional(),
});
integrationsRouter.post("/email/receive", async (req, res, next) => {
  try {
    res.json(await receiveEmailReply(replySchema.parse(req.body)));
  } catch (err) {
    next(err);
  }
});

/** POST /api/integrations/whatsapp/send */
const waSendSchema = z.object({
  to: z.string().min(7).max(20),
  body: z.string().min(1).max(4096),
  entity_type: z.enum(["lead", "deal", "contact", "company"]).optional(),
  entity_id: z.string().uuid().optional(),
});
integrationsRouter.post("/whatsapp/send", async (req, res, next) => {
  try {
    res.json(await sendWhatsApp(waSendSchema.parse(req.body)));
  } catch (err) {
    next(err);
  }
});

/** POST /api/integrations/whatsapp/receive — simulate/relay an inbound message. */
const waReceiveSchema = z.object({
  from: z.string().min(7).max(20),
  to: z.string().min(7).max(20),
  body: z.string().max(4096),
  entity_type: z.enum(["lead", "deal", "contact", "company"]).optional(),
  entity_id: z.string().uuid().optional(),
});
integrationsRouter.post("/whatsapp/receive", async (req, res, next) => {
  try {
    res.json(await receiveWhatsAppMessage(waReceiveSchema.parse(req.body)));
  } catch (err) {
    next(err);
  }
});

// ---- AI assistant (per lead) ----

/** POST /api/integrations/ai/leads/:id/summary */
integrationsRouter.post("/ai/leads/:id/summary", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const result = await summariseLead(id);
    if (result.summary) {
      // persist the summary on the lead for reuse
      const { query } = await import("../db/pool.js");
      await query("UPDATE leads SET ai_summary = $1, updated_at = now() WHERE id = $2", [
        result.summary,
        id,
      ]);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/** POST /api/integrations/ai/leads/:id/draft — intent: follow_up | proposal | qualification */
const draftSchema = z.object({
  intent: z.enum(["follow_up", "proposal", "qualification", "general"]).default("general"),
});
integrationsRouter.post("/ai/leads/:id/draft", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const body = draftSchema.parse(req.body ?? {});
    res.json(await draftReply(id, body.intent));
  } catch (err) {
    next(err);
  }
});

/** POST /api/integrations/ai/leads/:id/next-steps */
integrationsRouter.post("/ai/leads/:id/next-steps", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const result = await suggestNextSteps(id);
    if (!result.next_steps) throw new HttpError(500, "No suggestions generated");
    res.json(result);
  } catch (err) {
    next(err);
  }
});