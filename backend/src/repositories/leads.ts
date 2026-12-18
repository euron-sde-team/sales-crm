import type { RowDataPacket } from "./types.js";
import { query } from "../db/pool.js";

export interface LeadRow extends RowDataPacket {
  id: string;
  contact_id: string | null;
  company_id: string | null;
  assigned_to: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  source: string;
  status: string;
  score: number | null;
  message: string | null;
  ai_summary: string | null;
  dedupe_key: string | null;
  converted_deal_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadFilters {
  status?: string;
  source?: string;
  assigned_to?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

/** Stable dedup key: prefer email, fall back to phone + name. */
export function makeDedupeKey(input: {
  email?: string | null;
  phone?: string | null;
  name?: string | null;
}): string | null {
  const email = normaliseEmail(input.email);
  if (email) return `email:${email}`;
  const phone = normalisePhone(input.phone);
  if (phone) return `phone:${phone}`;
  const name = (input.name ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  return name ? `name:${name}` : null;
}

export function normaliseEmail(email?: string | null): string | null {
  const e = (email ?? "").trim().toLowerCase();
  return e.includes("@") ? e : null;
}

export function normalisePhone(phone?: string | null): string | null {
  const digits = (phone ?? "").replace(/[^\d]/g, "");
  return digits.length >= 7 ? digits : null;
}

export async function listLeads(filters: LeadFilters = {}): Promise<LeadRow[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  const add = (clause: string, value: unknown) => {
    params.push(value);
    where.push(clause.replace("?", `$${params.length}`));
  };
  if (filters.status) add("status = ?", filters.status);
  if (filters.source) add("source = ?", filters.source);
  if (filters.assigned_to) add("assigned_to = ?", filters.assigned_to);
  if (filters.search) {
    params.push(`%${filters.search}%`);
    where.push(
      `(name ILIKE $${params.length} OR email ILIKE $${params.length} OR phone ILIKE $${params.length})`
    );
  }
  params.push(Math.min(filters.limit ?? 50, 200));
  params.push(Math.max(filters.offset ?? 0, 0));
  const sql = `
    SELECT l.* FROM leads l
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY l.created_at DESC
    LIMIT $${params.length - 1} OFFSET $${params.length}
  `;
  return query<LeadRow>(sql, params);
}

export async function getLead(id: string): Promise<LeadRow | undefined> {
  const rows = await query<LeadRow>("SELECT * FROM leads WHERE id = $1", [id]);
  return rows[0];
}

export async function countLeads(): Promise<number> {
  const rows = await query<{ n: number }>("SELECT COUNT(*)::int AS n FROM leads");
  return rows[0].n;
}