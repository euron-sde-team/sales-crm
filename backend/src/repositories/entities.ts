import { query } from "../db/pool.js";
import type { RowDataPacket } from "./types.js";

export interface StageRow extends RowDataPacket {
  id: string;
  name: string;
  position: number;
  is_won: boolean;
  is_lost: boolean;
}

export interface DealRow extends RowDataPacket {
  id: string;
  lead_id: string | null;
  contact_id: string | null;
  company_id: string | null;
  owner_id: string | null;
  stage_id: string;
  title: string;
  value: string;
  currency: string;
  expected_close_date: string | null;
  status: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactRow extends RowDataPacket {
  id: string;
  company_id: string | null;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  title: string | null;
  created_at: string;
}

export interface CompanyRow extends RowDataPacket {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  website: string | null;
  phone: string | null;
  created_at: string;
}

export interface TaskRow extends RowDataPacket {
  id: string;
  lead_id: string | null;
  deal_id: string | null;
  contact_id: string | null;
  assigned_to: string | null;
  title: string;
  due_at: string | null;
  reminder_at: string | null;
  status: string;
  created_at: string;
  completed_at: string | null;
}

export interface ActivityRow extends RowDataPacket {
  id: string;
  entity_type: string;
  entity_id: string;
  type: string;
  user_id: string | null;
  body: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AttachmentRow extends RowDataPacket {
  id: string;
  entity_type: string;
  entity_id: string;
  filename: string;
  stored_name: string;
  mime_type: string | null;
  size_bytes: number;
  uploaded_by: string | null;
  created_at: string;
}

export interface UserRow extends RowDataPacket {
  id: string;
  name: string;
  email: string;
  role: string;
}

// ---- Stages ----
export async function listStages(): Promise<StageRow[]> {
  return query<StageRow>("SELECT * FROM stages ORDER BY position");
}

// ---- Deals ----
export async function listDeals(stageId?: string): Promise<DealRow[]> {
  if (stageId) {
    return query<DealRow>(
      "SELECT * FROM deals WHERE stage_id = $1 ORDER BY updated_at DESC",
      [stageId]
    );
  }
  return query<DealRow>("SELECT * FROM deals ORDER BY updated_at DESC");
}

export async function getDeal(id: string): Promise<DealRow | undefined> {
  return (
    await query<DealRow>("SELECT * FROM deals WHERE id = $1", [id])
  )[0];
}

// ---- Contacts ----
export async function listContacts(search?: string): Promise<ContactRow[]> {
  if (search) {
    return query<ContactRow>(
      `SELECT * FROM contacts
       WHERE first_name ILIKE $1 OR last_name ILIKE $1 OR email ILIKE $1 OR phone ILIKE $1
       ORDER BY created_at DESC LIMIT 200`,
      [`%${search}%`]
    );
  }
  return query<ContactRow>(
    "SELECT * FROM contacts ORDER BY created_at DESC LIMIT 200"
  );
}

export async function getContact(id: string): Promise<ContactRow | undefined> {
  return (
    await query<ContactRow>("SELECT * FROM contacts WHERE id = $1", [id])
  )[0];
}

// ---- Companies ----
export async function listCompanies(search?: string): Promise<CompanyRow[]> {
  if (search) {
    return query<CompanyRow>(
      `SELECT * FROM companies
       WHERE name ILIKE $1 OR domain ILIKE $1
       ORDER BY created_at DESC LIMIT 200`,
      [`%${search}%`]
    );
  }
  return query<CompanyRow>(
    "SELECT * FROM companies ORDER BY created_at DESC LIMIT 200"
  );
}

export async function getCompany(id: string): Promise<CompanyRow | undefined> {
  return (
    await query<CompanyRow>("SELECT * FROM companies WHERE id = $1", [id])
  )[0];
}

// ---- Tasks ----
export async function listTasks(
  filters: { status?: string; assigned_to?: string } = {}
): Promise<TaskRow[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filters.status) {
    params.push(filters.status);
    where.push(`status = $${params.length}`);
  }
  if (filters.assigned_to) {
    params.push(filters.assigned_to);
    where.push(`assigned_to = $${params.length}`);
  }
  return query<TaskRow>(
    `SELECT * FROM tasks ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY due_at NULLS LAST LIMIT 200`,
    params
  );
}

// ---- Activities ----
export async function listActivities(
  entityType: string,
  entityId: string
): Promise<ActivityRow[]> {
  return query<ActivityRow>(
    `SELECT * FROM activities
     WHERE entity_type = $1 AND entity_id = $2
     ORDER BY created_at DESC LIMIT 200`,
    [entityType, entityId]
  );
}

// ---- Attachments ----
export async function listAttachments(
  entityType: string,
  entityId: string
): Promise<AttachmentRow[]> {
  return query<AttachmentRow>(
    "SELECT * FROM attachments WHERE entity_type = $1 AND entity_id = $2 ORDER BY created_at DESC",
    [entityType, entityId]
  );
}

// ---- Users ----
export async function listUsers(): Promise<UserRow[]> {
  return query<UserRow>(
    "SELECT id, name, email, role FROM users WHERE is_active = TRUE ORDER BY name"
  );
}