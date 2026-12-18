import type { PoolClient } from "pg";
import { withTransaction } from "../db/pool.js";
import { HttpError } from "../middleware/errors.js";
import {
  makeDedupeKey,
  normaliseEmail,
  normalisePhone,
  type LeadRow,
} from "../repositories/leads.js";

export interface CreateLeadInput {
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null; // company name; matched/created by name or domain
  message?: string | null;
  source?: string;
  score?: number | null;
}

export interface CreateLeadResult {
  lead: LeadRow;
  deduplicated: boolean;
  assigned_to: string | null;
  assigned_rule?: string;
}

interface ExistingLeadRow extends LeadRow {
  status: string;
}

/**
 * Create a lead with:
 *  - deduplication on email (or phone, else name); an existing lead is returned
 *    with `deduplicated: true` instead of a second row,
 *  - company match/create by name or email domain, contact match/create by email,
 *  - assignment via the first matching assignment rule.
 */
export async function createLead(
  input: CreateLeadInput,
  client?: PoolClient
): Promise<CreateLeadResult> {
  const run = client
    ? () => insertLead(input, client)
    : () => withTransaction((c) => insertLead(input, c));
  return run();
}

async function insertLead(
  input: CreateLeadInput,
  c: PoolClient
): Promise<CreateLeadResult> {
  const email = normaliseEmail(input.email);
  const phone = normalisePhone(input.phone);
  const dedupeKey = makeDedupeKey({ email, phone, name: input.name });

  if (dedupeKey) {
    const dupes = await c.query<ExistingLeadRow>(
      "SELECT * FROM leads WHERE dedupe_key = $1",
      [dedupeKey]
    );
    if (dupes.rows[0]) {
      return { lead: dupes.rows[0], deduplicated: true, assigned_to: null };
    }
  }

  // Company: match by name (case-insensitive) or by email domain
  let companyId: string | null = null;
  const companyName = (input.company ?? "").trim();
  const domain = email ? email.split("@")[1] : null;
  if (companyName) {
    const r = await c.query<{ id: string }>(
      "SELECT id FROM companies WHERE lower(name) = lower($1) LIMIT 1",
      [companyName]
    );
    companyId = r.rows[0]?.id ?? null;
  }
  if (!companyId && domain) {
    const r = await c.query<{ id: string }>(
      "SELECT id FROM companies WHERE domain = $1 LIMIT 1",
      [domain]
    );
    if (r.rows[0]) {
      companyId = r.rows[0].id;
    } else {
      const created = await c.query<{ id: string }>(
        "INSERT INTO companies (name, domain) VALUES ($1, $2) RETURNING id",
        [companyName || domain, domain]
      );
      companyId = created.rows[0].id;
    }
  }

  // Contact: match by email
  let contactId: string | null = null;
  if (email) {
    const r = await c.query<{ id: string }>(
      "SELECT id FROM contacts WHERE email = $1 LIMIT 1",
      [email]
    );
    if (r.rows[0]) {
      contactId = r.rows[0].id;
    } else {
      const [first, ...rest] = input.name.trim().split(/\s+/);
      const created = await c.query<{ id: string }>(
        `INSERT INTO contacts (company_id, first_name, last_name, email, phone)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [companyId, first, rest.join(" ") || null, email, phone]
      );
      contactId = created.rows[0].id;
    }
  }

  // Assignment rules: first rule whose source/keyword matches the lead source
  const assigned = await pickAssignee(c, input.source ?? "api");

  const inserted = await c.query<LeadRow>(
    `INSERT INTO leads (name, email, phone, company_id, contact_id, source,
                        message, score, assigned_to, dedupe_key, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'new')
     RETURNING *`,
    [
      input.name.trim(),
      email,
      phone,
      companyId,
      contactId,
      input.source ?? "api",
      input.message ?? null,
      input.score ?? null,
      assigned?.userId ?? null,
      dedupeKey,
    ]
  );
  const lead = inserted.rows[0];

  await c.query(
    `INSERT INTO activities (entity_type, entity_id, type, user_id, body, metadata)
     VALUES ('lead', $1, 'created', $2, $3, $4)`,
    [
      lead.id,
      assigned?.userId ?? null,
      `Lead captured via ${lead.source}`,
      JSON.stringify({ source: lead.source, deduplicated: false }),
    ]
  );

  return {
    lead,
    deduplicated: false,
    assigned_to: assigned?.userId ?? null,
    assigned_rule: assigned?.rule,
  };
}

async function pickAssignee(
  c: PoolClient,
  source: string
): Promise<{ userId: string; rule: string } | null> {
  const rules = await c.query<{
    match_source: string | null;
    match_keyword: string;
    user_id: string;
  }>("SELECT * FROM assignment_rules ORDER BY position ASC, created_at ASC");
  const lower = source.toLowerCase();
  for (const rule of rules.rows) {
    if (rule.match_source && rule.match_source.toLowerCase() !== lower) continue;
    if (!lower.includes(rule.match_keyword.toLowerCase())) continue;
    return { userId: rule.user_id, rule: rule.match_keyword };
  }
  return null;
}

export interface CsvImportResult {
  imported: number;
  deduplicated: number;
  failed: number;
  errors: { row: number; message: string }[];
}

/**
 * Import leads from parsed CSV rows. Expected headers (case-insensitive):
 * name, email, phone, company, message, source (optional, defaults to "csv").
 */
export async function importLeadsFromRows(
  rows: Record<string, string>[]
): Promise<CsvImportResult> {
  const result: CsvImportResult = {
    imported: 0,
    deduplicated: 0,
    failed: 0,
    errors: [],
  };
  for (const [i, row] of rows.entries()) {
    const get = (key: string) => {
      const entry = Object.entries(row).find(
        ([k]) => k.trim().toLowerCase() === key
      );
      return entry?.[1]?.trim() || null;
    };
    const name = get("name");
    const email = get("email");
    const phone = get("phone");
    if (!name && !email && !phone) {
      result.failed++;
      result.errors.push({ row: i + 1, message: "No name, email or phone" });
      continue;
    }
    try {
      const created = await createLead({
        name: name || email || phone!,
        email,
        phone,
        company: get("company"),
        message: get("message"),
        source: get("source") ?? "csv",
      });
      if (created.deduplicated) result.deduplicated++;
      else result.imported++;
    } catch (err) {
      result.failed++;
      result.errors.push({
        row: i + 1,
        message: err instanceof HttpError ? err.message : "Import failed",
      });
    }
  }
  return result;
}