import { Router } from "express";
import multer from "multer";
import { parse } from "csv-parse/sync";
import { z } from "zod";
import { getLead, listLeads } from "../repositories/leads.js";
import { createLead, importLeadsFromRows } from "../services/leads.js";
import { HttpError } from "../middleware/errors.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB CSV cap
});

export const leadsRouter = Router();

const createLeadSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  company: z.string().max(200).optional().nullable(),
  message: z.string().max(5000).optional().nullable(),
  source: z.string().max(60).optional(),
  score: z.number().int().min(0).max(100).optional().nullable(),
});

/** POST /api/leads — REST API capture. */
leadsRouter.post("/", async (req, res, next) => {
  try {
    const input = createLeadSchema.parse(req.body);
    const result = await createLead({ ...input, source: input.source ?? "api" });
    res
      .status(result.deduplicated ? 200 : 201)
      .json({ deduplicated: result.deduplicated, lead: result.lead });
  } catch (err) {
    next(err);
  }
});

/** POST /api/leads/form — public website form capture (source fixed to "form"). */
const formSchema = createLeadSchema.omit({ source: true, score: true });
leadsRouter.post("/form", async (req, res, next) => {
  try {
    const input = formSchema.parse(req.body);
    const result = await createLead({ ...input, source: "form" });
    res
      .status(result.deduplicated ? 200 : 201)
      .json({ deduplicated: result.deduplicated, lead: result.lead });
  } catch (err) {
    next(err);
  }
});

/** POST /api/leads/import — CSV file upload. */
leadsRouter.post("/import", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) throw new HttpError(400, "CSV file required (field name: file)");
    const text = req.file.buffer.toString("utf8");
    const rows = parse(text, {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
    }) as Record<string, string>[];
    if (rows.length === 0) throw new HttpError(400, "CSV has no data rows");
    const result = await importLeadsFromRows(rows);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/** GET /api/leads — list with filters. */
leadsRouter.get("/", async (req, res, next) => {
  try {
    const q = z
      .object({
        status: z.string().optional(),
        source: z.string().optional(),
        assigned_to: z.string().uuid().optional(),
        search: z.string().optional(),
        limit: z.coerce.number().int().positive().max(200).default(50),
        offset: z.coerce.number().int().positive().default(0),
      })
      .parse(req.query);
    const leads = await listLeads(q);
    res.json({ leads });
  } catch (err) {
    next(err);
  }
});

/** GET /api/leads/:id */
leadsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const lead = await getLead(id);
    if (!lead) throw new HttpError(404, "Lead not found");
    res.json({ lead });
  } catch (err) {
    next(err);
  }
});