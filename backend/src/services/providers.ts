import { query } from "../db/pool.js";
import { config } from "../config.js";

export interface SendEmailInput {
  to: string;
  subject: string;
  body: string;
  entityType?: string;
  entityId?: string;
}

export interface SendWhatsAppInput {
  to: string; // phone number
  body: string;
  entityType?: string;
  entityId?: string;
}

/**
 * Pluggable providers. Every integration goes through this interface so a real
 * provider (SMTP, an approved WhatsApp Business API, an OpenAI-style model API)
 * can be swapped in via env config without touching the routes.
 * The default "mock" providers keep everything local: no API keys needed.
 */

async function logMessage(input: {
  channel: "email" | "whatsapp";
  direction: "inbound" | "outbound";
  from: string;
  to: string;
  subject?: string | null;
  body?: string | null;
  providerMessageId?: string | null;
  activityId?: string | null;
}) {
  await query(
    `INSERT INTO messages (channel, direction, provider_message_id, from_addr, to_addr,
                           subject, body, activity_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      input.channel,
      input.direction,
      input.providerMessageId,
      input.from,
      input.to,
      input.subject ?? null,
      input.body ?? null,
      input.activityId,
    ]
  );
}

async function logActivity(
  entityType: string | undefined,
  entityId: string | undefined,
  type: "email_sent" | "email_received" | "whatsapp_sent" | "whatsapp_received",
  body: string | null
): Promise<string | null> {
  if (!entityType || !entityId) return null;
  const rows = await query<{ id: string }>(
    `INSERT INTO activities (entity_type, entity_id, type, body)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [entityType, entityId, type, body]
  );
  return rows[0]?.id ?? null;
}

// ---- Email ----

export async function sendEmail(input: SendEmailInput): Promise<{ provider: string; logged: boolean }> {
  const provider = config.integrations.email;
  const activityId = await logActivity(
    input.entityType,
    input.entityId,
    "email_sent",
    `${input.subject}: ${input.body.slice(0, 120)}`
  );

  if (provider === "mock") {
    // Mock: just log. In a real setup this would hand off to an SMTP transport.
    await logMessage({
      channel: "email",
      direction: "outbound",
      from: "sales@salescrm.local",
      to: input.to,
      subject: input.subject,
      body: input.body,
      activityId,
    });
    return { provider: "mock", logged: true };
  }

  // Future: implement SMTP / transactional email provider here.
  throw new Error(`Email provider "${provider}" is not implemented yet (use EMAIL_PROVIDER=mock)`);
}

/**
 * Simulate receiving an email reply (webhook endpoint in production).
 * Logs the inbound message and a matching activity.
 */
export async function receiveEmailReply(input: {
  from: string;
  to: string;
  subject: string;
  body: string;
  entityType?: string;
  entityId?: string;
}): Promise<{ logged: boolean }> {
  const activityId = await logActivity(
    input.entityType,
    input.entityId,
    "email_received",
    `Reply: ${input.body.slice(0, 120)}`
  );
  await logMessage({
    channel: "email",
    direction: "inbound",
    from: input.from,
    to: input.to,
    subject: input.subject,
    body: input.body,
    activityId,
  });
  return { logged: true };
}

// ---- WhatsApp ----

export async function sendWhatsApp(input: SendWhatsAppInput): Promise<{ provider: string; logged: boolean }> {
  const provider = config.integrations.whatsapp;
  const activityId = await logActivity(
    input.entityType,
    input.entityId,
    "whatsapp_sent",
    input.body.slice(0, 120)
  );

  if (provider === "mock") {
    await logMessage({
      channel: "whatsapp",
      direction: "outbound",
      from: "sales-crm",
      to: input.to,
      body: input.body,
      activityId,
    });
    return { provider: "mock", logged: true };
  }

  // Future: implement an approved WhatsApp Business API provider here.
  throw new Error(
    `WhatsApp provider "${provider}" is not implemented yet (use WHATSAPP_PROVIDER=mock)`
  );
}

/** Simulate an inbound WhatsApp message (webhook endpoint in production). */
export async function receiveWhatsAppMessage(input: {
  from: string;
  to: string;
  body: string;
  entityType?: string;
  entityId?: string;
}): Promise<{ logged: boolean }> {
  const activityId = await logActivity(
    input.entityType,
    input.entityId,
    "whatsapp_received",
    input.body.slice(0, 120)
  );
  await logMessage({
    channel: "whatsapp",
    direction: "inbound",
    from: input.from,
    to: input.to,
    body: input.body,
    activityId,
  });
  return { logged: true };
}