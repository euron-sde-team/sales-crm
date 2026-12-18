import { Router } from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { z } from "zod";
import { config } from "../config.js";
import { HttpError } from "../middleware/errors.js";
import { query } from "../db/pool.js";
import {
  listActivities,
  listAttachments,
  listCompanies,
  listContacts,
  listTasks,
  listUsers,
  getCompany,
  getContact,
} from "../repositories/entities.js";

export const contactsRouter = Router();
export const companiesRouter = Router();
export const tasksRouter = Router();
export const activitiesRouter = Router();
export const attachmentsRouter = Router();
export const usersRouter = Router();

const ENTITY_TYPES = ["lead", "deal", "contact", "company"] as const;

usersRouter.get("/", async (_req, res, next) => {
  try {
    res.json({ users: await listUsers() });
  } catch (err) {
    next(err);
  }
});

contactsRouter.get("/", async (req, res, next) => {
  try {
    const search = z.string().max(100).optional().parse(req.query.search);
    res.json({ contacts: await listContacts(search) });
  } catch (err) {
    next(err);
  }
});

contactsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const contact = await getContact(id);
    if (!contact) throw new HttpError(404, "Contact not found");
    const activities = await listActivities("contact", id);
    const company = contact.company_id ? await getCompany(contact.company_id) : null;
    res.json({ contact, company, activities });
  } catch (err) {
    next(err);
  }
});

companiesRouter.get("/", async (req, res, next) => {
  try {
    const search = z.string().max(100).optional().parse(req.query.search);
    res.json({ companies: await listCompanies(search) });
  } catch (err) {
    next(err);
  }
});

companiesRouter.get("/:id", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const company = await getCompany(id);
    if (!company) throw new HttpError(404, "Company not found");
    const contacts = await listContacts();
    const activities = await listActivities("company", id);
    res.json({
      company,
      contacts: contacts.filter((c) => c.company_id === id),
      activities,
    });
  } catch (err) {
    next(err);
  }
});

tasksRouter.get("/", async (req, res, next) => {
  try {
    const q = z
      .object({
        status: z.enum(["open", "done", "cancelled"]).optional(),
        assigned_to: z.string().uuid().optional(),
      })
      .parse(req.query);
    res.json({ tasks: await listTasks(q) });
  } catch (err) {
    next(err);
  }
});

const taskSchema = z.object({
  title: z.string().min(1).max(200),
  lead_id: z.string().uuid().nullable().optional(),
  deal_id: z.string().uuid().nullable().optional(),
  contact_id: z.string().uuid().nullable().optional(),
  assigned_to: z.string().uuid().nullable().optional(),
  due_at: z.string().datetime().nullable().optional(),
  reminder_at: z.string().datetime().nullable().optional(),
});

tasksRouter.post("/", async (req, res, next) => {
  try {
    const body = taskSchema.parse(req.body);
    const rows = await query(
      `INSERT INTO tasks (title, lead_id, deal_id, contact_id, assigned_to, due_at, reminder_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        body.title,
        body.lead_id ?? null,
        body.deal_id ?? null,
        body.contact_id ?? null,
        body.assigned_to ?? null,
        body.due_at ?? null,
        body.reminder_at ?? null,
      ]
    );
    res.status(201).json({ task: rows[0] });
  } catch (err) {
    next(err);
  }
});

tasksRouter.post("/:id/complete", async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const rows = await query(
      "UPDATE tasks SET status = 'done', completed_at = now() WHERE id = $1 RETURNING *",
      [id]
    );
    if (!rows[0]) throw new HttpError(404, "Task not found");
    res.json({ task: rows[0] });
  } catch (err) {
    next(err);
  }
});

/** GET /api/activities?entity_type=lead&entity_id=... — follow-up history. */
activitiesRouter.get("/", async (req, res, next) => {
  try {
    const q = z
      .object({
        entity_type: z.enum(ENTITY_TYPES),
        entity_id: z.string().uuid(),
      })
      .parse(req.query);
    res.json({ activities: await listActivities(q.entity_type, q.entity_id) });
  } catch (err) {
    next(err);
  }
});

const noteSchema = z.object({ body: z.string().min(1).max(5000) });

/** POST /api/activities/note — add a note to any entity. */
activitiesRouter.post("/note", async (req, res, next) => {
  try {
    const q = z
      .object({ entity_type: z.enum(ENTITY_TYPES), entity_id: z.string().uuid() })
      .parse(req.query);
    const body = noteSchema.parse(req.body);
    const rows = await query(
      `INSERT INTO activities (entity_type, entity_id, type, body)
       VALUES ($1, $2, 'note', $3) RETURNING *`,
      [q.entity_type, q.entity_id, body.body]
    );
    res.status(201).json({ activity: rows[0] });
  } catch (err) {
    next(err);
  }
});

// ---- Attachments ----
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

/** POST /api/attachments — upload a file for an entity. */
attachmentsRouter.post("/", upload.single("file"), async (req, res, next) => {
  try {
    const q = z
      .object({ entity_type: z.enum(ENTITY_TYPES), entity_id: z.string().uuid() })
      .parse(req.query);
    if (!req.file) throw new HttpError(400, "file field required");

    const dir = path.join(config.uploadsDir, q.entity_type, q.entity_id);
    await mkdir(dir, { recursive: true });
    const storedName = `${randomUUID()}${path.extname(req.file.originalname)}`;
    await writeFile(path.join(dir, storedName), req.file.buffer);

    const rows = await query(
      `INSERT INTO attachments (entity_type, entity_id, filename, stored_name, mime_type, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        q.entity_type,
        q.entity_id,
        req.file.originalname.slice(0, 250),
        storedName,
        req.file.mimetype,
        req.file.size,
      ]
    );
    res.status(201).json({ attachment: rows[0] });
  } catch (err) {
    next(err);
  }
});

/** GET /api/attachments?entity_type=lead&entity_id=... */
attachmentsRouter.get("/", async (req, res, next) => {
  try {
    const q = z
      .object({
        entity_type: z.enum(ENTITY_TYPES),
        entity_id: z.string().uuid(),
      })
      .parse(req.query);
    res.json({ attachments: await listAttachments(q.entity_type, q.entity_id) });
  } catch (err) {
    next(err);
  }
});