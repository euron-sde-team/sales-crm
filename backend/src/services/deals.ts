import type { PoolClient } from "pg";
import { withTransaction } from "../db/pool.js";
import { HttpError } from "../middleware/errors.js";
import {
  getDeal,
  listStages,
  type DealRow,
  type StageRow,
} from "../repositories/entities.js";
import { getLead } from "../repositories/leads.js";

/**
 * Move a deal to another stage. Logging a stage_change activity keeps the
 * follow-up history complete, and won/lost stages close the deal.
 */
export async function moveDealStage(
  dealId: string,
  stageId: string
): Promise<DealRow> {
  const deal = await getDeal(dealId);
  if (!deal) throw new HttpError(404, "Deal not found");

  const stages = await listStages();
  const stage = stages.find((s) => s.id === stageId);
  if (!stage) throw new HttpError(404, "Stage not found");

  const status = stage.is_won ? "won" : stage.is_lost ? "lost" : "open";

  await withTransaction(async (c: PoolClient) => {
    await c.query(
      `UPDATE deals SET stage_id = $1, status = $2,
              closed_at = ${status === "open" ? "NULL" : "now()"},
              updated_at = now()
       WHERE id = $3`,
      [stageId, status, dealId]
    );

    if (deal.lead_id) {
      if (status === "won") {
        await c.query(
          "UPDATE leads SET status = 'converted', converted_deal_id = $1 WHERE id = $2",
          [dealId, deal.lead_id]
        );
      }
      const oldStage = stages.find((s) => s.id === deal.stage_id);
      await c.query(
        `INSERT INTO activities (entity_type, entity_id, type, body, metadata)
         VALUES ('deal', $1, 'stage_change', $2, $3)`,
        [
          dealId,
          `Moved from ${oldStage?.name ?? "?"} to ${stage.name}`,
          JSON.stringify({ from: deal.stage_id, to: stageId }),
        ]
      );
    }
  });

  return (await getDeal(dealId))!;
}

/**
 * Convert a lead into a deal. The lead is marked converted and linked back
 * to the new deal; the deal starts in the first (lowest position) stage.
 */
export async function convertLeadToDeal(
  leadId: string,
  input: { title?: string; value?: number; ownerId?: string | null }
): Promise<{ deal: DealRow; leadId: string }> {
  const lead = await getLead(leadId);
  if (!lead) throw new HttpError(404, "Lead not found");
  if (lead.status === "converted" && lead.converted_deal_id) {
    throw new HttpError(409, "Lead already converted");
  }

  const stages = await listStages();
  const firstStage = stages.find((s) => !s.is_won && !s.is_lost) ?? stages[0];

  const deal = await withTransaction(async (c: PoolClient) => {
    const inserted = await c.query<DealRow>(
      `INSERT INTO deals (lead_id, contact_id, company_id, owner_id, stage_id,
                          title, value, currency)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'USD') RETURNING *`,
      [
        lead.id,
        lead.contact_id,
        lead.company_id,
        input.ownerId ?? lead.assigned_to,
        firstStage.id,
        input.title ?? `${lead.name} — opportunity`,
        input.value ?? 0,
      ]
    );
    const newDeal = inserted.rows[0];

    await c.query(
      "UPDATE leads SET status = 'converted', converted_deal_id = $1, updated_at = now() WHERE id = $2",
      [newDeal.id, lead.id]
    );

    await c.query(
      `INSERT INTO activities (entity_type, entity_id, type, body, metadata)
       VALUES ('deal', $1, 'created', $2, $3)`,
      [
        newDeal.id,
        `Deal created from lead "${lead.name}"`,
        JSON.stringify({ lead_id: lead.id }),
      ]
    );
    await c.query(
      `INSERT INTO activities (entity_type, entity_id, type, body, metadata)
       VALUES ('lead', $1, 'status_change', $2, $3)`,
      [lead.id, "Converted to deal", JSON.stringify({ deal_id: newDeal.id })]
    );

    return newDeal;
  });

  return { deal, leadId: lead.id };
}

export type { StageRow };