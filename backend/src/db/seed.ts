import { createHash, scryptSync } from "node:crypto";
import { runMigrations } from "./migrate.js";
import { query, withTransaction } from "./pool.js";
import type { PoolClient } from "pg";

/** Hash a local password with scrypt (no external auth service needed). */
export function hashPassword(password: string): string {
  const salt = createHash("sha256").update("sales-crm-salt").digest("hex").slice(0, 16);
  return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
}

const STAGES = [
  { name: "New", position: 1 },
  { name: "Qualified", position: 2 },
  { name: "Proposal", position: 3 },
  { name: "Negotiation", position: 4 },
  { name: "Won", position: 5, is_won: true },
  { name: "Lost", position: 6, is_lost: true },
];

const USERS = [
  { name: "Admin User", email: "admin@salescrm.local", role: "admin" },
  { name: "Rita Rep", email: "rita@salescrm.local", role: "rep" },
  { name: "Sam Sales", email: "sam@salescrm.local", role: "rep" },
];

/**
 * Seed demo data so the app is usable immediately after a fresh `docker compose up`.
 * Safe to run repeatedly: it skips when users already exist.
 */
export async function seed(): Promise<string> {
  const existing = await query<{ n: number }>("SELECT COUNT(*)::int AS n FROM users");
  if (existing[0].n > 0) return "Database already seeded; nothing to do";

  return withTransaction(async (c: PoolClient) => {
    const userIds: Record<string, string> = {};
    for (const u of USERS) {
      const rows = await c.query(
        `INSERT INTO users (name, email, role, password_hash)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [u.name, u.email, u.role, hashPassword("password123")]
      );
      userIds[u.email] = rows.rows[0].id;
    }

    const stageIds: Record<string, string> = {};
    for (const s of STAGES) {
      const rows = await c.query(
        `INSERT INTO stages (name, position, is_won, is_lost)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [s.name, s.position, s.is_won ?? false, s.is_lost ?? false]
      );
      stageIds[s.name] = rows.rows[0].id;
    }

    // Assignment rules: round-robin-ish by source keyword
    const ruleRows = await c.query("SELECT email, id FROM users WHERE role = 'rep'");
    const repIds = ruleRows.rows.map((r) => r.id as string);
    await c.query(
      `INSERT INTO assignment_rules (match_source, match_keyword, user_id, position)
       VALUES ($1, $1, $2, 1)`,
      ["website", repIds[0] ?? userIds["admin@salescrm.local"]]
    );

    // Demo companies + contacts
    const companyRows = await c.query(
      `INSERT INTO companies (name, domain, industry) VALUES
        ('Acme Industries', 'acme.example.com', 'Manufacturing'),
        ('Northwind Retail', 'northwind.example.com', 'Retail') RETURNING id, name`
    );
    const acme = companyRows.rows.find((r) => r.name === "Acme Industries")!.id as string;
    const northwind = companyRows.rows.find((r) => r.name === "Northwind Retail")!.id as string;

    await c.query(
      `INSERT INTO contacts (company_id, first_name, last_name, email, phone, title) VALUES
        ($1, 'Jane', 'Doe', 'jane@acme.example.com', '+15550001111', 'VP Procurement'),
        ($2, 'Omar', 'Khan', 'omar@northwind.example.com', '+15550002222', 'Store Owner')`,
      [acme, northwind]
    );

    // Demo leads
    await c.query(
      `INSERT INTO leads (name, email, phone, source, status, message, assigned_to, contact_id, company_id)
       VALUES
        ('Acme Industries enquiry', 'sales@acme.example.com', '+15550001112', 'form', 'new',
         'Interested in a bulk quote for Q1.', $1, NULL, $2),
        ('Northwind follow-up', 'omar@northwind.example.com', '+15550002222', 'csv', 'contacted',
         'Called back about the retail plan.', $3, NULL, $4)`,
      [repIds[0] ?? null, acme, repIds[1] ?? null, northwind]
    );

    // Demo deal in Negotiation
    await c.query(
      `INSERT INTO deals (title, value, currency, stage_id, owner_id, expected_close_date)
       VALUES ('Acme bulk order', 12000, 'USD', $1, $2, now() + interval '30 days')`,
      [stageIds["Negotiation"], repIds[0] ?? null]
    );

    // Demo task
    await c.query(
      `INSERT INTO tasks (title, assigned_to, due_at, reminder_at)
       VALUES ('Call Acme about proposal', $1, now() + interval '2 days', now() + interval '1 day')`,
      [repIds[0] ?? null]
    );

    return `Seeded ${USERS.length} users, ${STAGES.length} stages, 2 companies, 2 leads, 1 deal, 1 task`;
  });
}

if (process.argv[1] && process.argv[1].endsWith("seed.ts")) {
  runMigrations()
    .then(seed)
    .then((msg) => {
      // eslint-disable-next-line no-console
      console.log(msg);
      process.exit(0);
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error(err);
      process.exit(1);
    });
}