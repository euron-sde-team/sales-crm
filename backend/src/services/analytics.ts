import { query } from "../db/pool.js";

export interface DashboardStats {
  totalLeads: number;
  newLeadsThisMonth: number;
  leadsBySource: { source: string; count: number }[];
  conversionRate: number;              // percentage
  pipelineValue: number;
  dealsByStage: { stage: string; count: number; total_value: string }[];
  repPerformance: {
    id: string;
    name: string;
    leadsAssigned: number;
    dealsWon: number;
    totalWonValue: string;
  }[];
  recentActivity: { type: string; body: string | null; created_at: string }[];
}

/**
 * The analytics dashboard: every metric is built from live local data so it
 * works immediately with zero external dependencies.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const [totalLeads] = await query<{ n: number }>("SELECT COUNT(*)::int AS n FROM leads");
  const [newThisMonth] = await query<{ n: number }>(
    "SELECT COUNT(*)::int AS n FROM leads WHERE created_at >= date_trunc('month', now())"
  );

  const leadsBySource = await query<{ source: string; count: number }>(
    "SELECT source, COUNT(*)::int AS count FROM leads GROUP BY source ORDER BY count DESC"
  );

  // Conversion rate: (converted / (converted + unqualified)) * 100 — close-ended leads only
  const [closed] = await query<{ n: number }>(
    "SELECT COUNT(*)::int AS n FROM leads WHERE status IN ('converted', 'unqualified')"
  );
  const [converted] = await query<{ n: number }>(
    "SELECT COUNT(*)::int AS n FROM leads WHERE status = 'converted'"
  );
  const conversionRate = closed.n > 0 ? Math.round((converted.n / closed.n) * 100) : 0;

  const [pipelineTotal] = await query<{ total: string }>(
    "SELECT COALESCE(SUM(value), 0)::text AS total FROM deals WHERE status = 'open'"
  );

  const dealsByStage = await query<{ stage: string; count: number; total_value: string }>(
    `SELECT s.name AS stage, COUNT(d.*)::int AS count,
            COALESCE(SUM(d.value), 0)::text AS total_value
     FROM stages s
     LEFT JOIN deals d ON d.stage_id = s.id AND d.status = 'open'
     GROUP BY s.name, s.position
     ORDER BY s.position`
  );

  const repPerformance = await query<{
    id: string;
    name: string;
    leads_assigned: number;
    deals_won: number;
    total_won_value: string;
  }>(
    `SELECT u.id, u.name,
            COALESCE(l.n, 0)::int AS leads_assigned,
            COALESCE(d.won, 0)::int AS deals_won,
            COALESCE(d.val, '0') AS total_won_value
     FROM users u
     LEFT JOIN (SELECT assigned_to, COUNT(*)::int AS n FROM leads GROUP BY assigned_to) l
       ON l.assigned_to = u.id
     LEFT JOIN (SELECT owner_id, COUNT(*)::int AS won, COALESCE(SUM(value)::text, '0') AS val
                FROM deals WHERE status = 'won' GROUP BY owner_id) d
       ON d.owner_id = u.id
     WHERE u.is_active = TRUE AND u.role = 'rep'
     ORDER BY u.name`
  );

  const recentActivity = await query<{
    type: string;
    body: string | null;
    created_at: string;
  }>(
    "SELECT type, body, created_at FROM activities ORDER BY created_at DESC LIMIT 50"
  );

  return {
    totalLeads: totalLeads.n,
    newLeadsThisMonth: newThisMonth.n,
    leadsBySource,
    conversionRate,
    pipelineValue: Number(pipelineTotal.total),
    dealsByStage,
    repPerformance: repPerformance.map((r) => ({
      id: r.id,
      name: r.name,
      leadsAssigned: r.leads_assigned,
      dealsWon: r.deals_won,
      totalWonValue: r.total_won_value,
    })),
    recentActivity,
  };
}