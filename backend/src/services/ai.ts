import { getLead, type LeadRow } from "../repositories/leads.js";
import { getDeal, listActivities } from "../repositories/entities.js";
import { config } from "../config.js";

export interface AiResponse {
  provider: string;
  summary?: string;
  draft?: string;
  next_steps?: string[];
  cached: boolean;
}

/**
 * AI-assisted features: lead summaries, reply drafts, next-step suggestions.
 *
 * The "mock" provider (default) generates deterministic, useful text from the
 * CRM data itself so the feature works fully offline. A real provider
 * (OpenAI-style configured model API) can be plugged in via AI_PROVIDER env
 * without changing any route.
 */
export async function summariseLead(leadId: string): Promise<AiResponse> {
  const lead = await getLead(leadId);
  if (!lead) throw new Error("Lead not found");
  const provider = config.integrations.ai;

  if (provider === "mock") {
    const activities = await listActivities("lead", lead.id);
    const summary = mockSummary(lead, activities.length);
    return { provider: "mock", summary, cached: false };
  }

  // Future: call the configured model API with the lead context.
  throw new Error(`AI provider "${provider}" is not implemented yet (use AI_PROVIDER=mock)`);
}

export async function draftReply(leadId: string, intent: string): Promise<AiResponse> {
  const lead = await getLead(leadId);
  if (!lead) throw new Error("Lead not found");
  const provider = config.integrations.ai;

  if (provider === "mock") {
    const draft = mockDraft(lead, intent);
    return { provider: "mock", draft, cached: false };
  }
  throw new Error(`AI provider "${provider}" is not implemented yet (use AI_PROVIDER=mock)`);
}

export async function suggestNextSteps(leadId: string): Promise<AiResponse> {
  const lead = await getLead(leadId);
  if (!lead) throw new Error("Lead not found");
  const provider = config.integrations.ai;

  if (provider === "mock") {
    const activities = await listActivities("lead", lead.id);
    return { provider: "mock", next_steps: mockNextSteps(lead, activities.length), cached: false };
  }
  throw new Error(`AI provider "${provider}" is not implemented yet (use AI_PROVIDER=mock)`);
}

// ---- Mock generators (deterministic, data-driven) ----

function mockSummary(lead: LeadRow, activityCount: number): string {
  const parts: string[] = [];
  parts.push(`${lead.name} is a ${lead.status} lead from ${lead.source}.`);
  if (lead.message) parts.push(`Their message: "${lead.message.slice(0, 160)}"`);
  if (lead.email || lead.phone) {
    const contact = [lead.email, lead.phone].filter(Boolean).join(", ");
    parts.push(`Best reached at ${contact}.`);
  }
  parts.push(`There ${activityCount === 1 ? "has been" : "have been"} ${activityCount} logged interactions so far.`);
  if (lead.score != null) parts.push(`Current score: ${lead.score}/100.`);
  return parts.join(" ");
}

function mockDraft(lead: LeadRow, intent: string): string {
  const firstName = lead.name.split(/\s+/)[0];
  const base = `Hi ${firstName}, thanks for reaching out via our ${lead.source} form.`;
  switch (intent) {
    case "follow_up":
      return `${base} I wanted to follow up on your enquiry${lead.message ? ` about "${lead.message.slice(0, 80)}"` : ""}. Would you have 15 minutes this week to discuss how we can help?`;
    case "proposal":
      return `${base} I've put together a proposal tailored to your needs and would love to walk you through it. When works best for a short call?`;
    case "qualification":
      return `${base} Before we move forward, could you share a bit more about your timeline and budget so I can recommend the right plan?`;
    default:
      return `${base} How can I help you today?`;
  }
}

function mockNextSteps(lead: LeadRow, activityCount: number): string[] {
  const steps: string[] = [];
  if (lead.status === "new") {
    steps.push("Make first contact within 24 hours (email or WhatsApp).");
    steps.push("Qualify budget, timeline and decision-maker.");
  } else if (lead.status === "contacted") {
    steps.push("Follow up on the last conversation and confirm interest.");
    steps.push("Schedule a discovery call.");
  } else if (lead.status === "qualified") {
    steps.push("Prepare and send a tailored proposal.");
    steps.push("Set a reminder to check in 3 days after sending.");
  } else if (lead.status === "converted") {
    steps.push("Deal is in the pipeline — move it forward through the stages.");
    steps.push("Keep the follow-up history updated after every touch.");
  } else {
    steps.push("Re-engage or mark unqualified with a reason.");
  }
  if (activityCount === 0) steps.unshift("No interactions logged yet — start with an introduction.");
  return steps;
}