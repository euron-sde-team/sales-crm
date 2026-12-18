const BASE = "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

export interface Lead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  source: string;
  status: string;
  score: number | null;
  message: string | null;
  ai_summary: string | null;
  assigned_to: string | null;
  company_id: string | null;
  contact_id: string | null;
  converted_deal_id: string | null;
  created_at: string;
}

export interface Deal {
  id: string;
  title: string;
  value: string;
  currency: string;
  stage_id: string;
  status: string;
  owner_id: string | null;
  lead_id: string | null;
  expected_close_date: string | null;
  created_at: string;
}

export interface Stage {
  id: string;
  name: string;
  position: number;
  is_won: boolean;
  is_lost: boolean;
}

export interface Contact {
  id: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  title: string | null;
  company_id: string | null;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  status: string;
  due_at: string | null;
  assigned_to: string | null;
  deal_id: string | null;
  lead_id: string | null;
  created_at: string;
}

export interface Activity {
  id: string;
  entity_type: string;
  entity_id: string;
  type: string;
  body: string | null;
  created_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface DashboardStats {
  totalLeads: number;
  newLeadsThisMonth: number;
  leadsBySource: { source: string; count: number }[];
  conversionRate: number;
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

export const api = {
  // Leads
  listLeads: (params?: Record<string, string>) =>
    request<{ leads: Lead[] }>(`/leads?${new URLSearchParams(params).toString()}`),
  getLead: (id: string) => request<{ lead: Lead }>(`/leads/${id}`),
  createLead: (data: Record<string, unknown>) =>
    request<{ deduplicated: boolean; lead: Lead }>("/leads", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  convertLead: (id: string, data?: Record<string, unknown>) =>
    request<{ deal: Deal }>(`/leads/${id}/convert`, {
      method: "POST",
      body: JSON.stringify(data ?? {}),
    }),

  // Deals & stages
  listDeals: () => request<{ deals: Deal[] }>("/deals"),
  listStages: () => request<{ stages: Stage[] }>("/stages"),
  moveDealStage: (dealId: string, stageId: string) =>
    request<{ deal: Deal }>(`/deals/${dealId}/stage`, {
      method: "POST",
      body: JSON.stringify({ stage_id: stageId }),
    }),

  // Contacts & companies
  listContacts: (search?: string) =>
    request<{ contacts: Contact[] }>(`/contacts${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  listCompanies: (search?: string) =>
    request<{ companies: Company[] }>(`/companies${search ? `?search=${encodeURIComponent(search)}` : ""}`),

  // Tasks
  listTasks: () => request<{ tasks: Task[] }>("/tasks"),
  createTask: (data: Record<string, unknown>) =>
    request<{ task: Task }>("/tasks", { method: "POST", body: JSON.stringify(data) }),
  completeTask: (id: string) =>
    request<{ task: Task }>(`/tasks/${id}/complete`, { method: "POST" }),

  // Activities
  listActivities: (entityType: string, entityId: string) =>
    request<{ activities: Activity[] }>(`/activities?entity_type=${entityType}&entity_id=${entityId}`),
  addNote: (entityType: string, entityId: string, body: string) =>
    request<{ activity: Activity }>(`/activities/note?entity_type=${entityType}&entity_id=${entityId}`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),

  // Users
  listUsers: () => request<{ users: User[] }>("/users"),

  // Analytics
  getDashboard: () => request<{ stats: DashboardStats }>("/analytics/dashboard"),

  // Integrations
  aiSummary: (leadId: string) =>
    request<{ summary: string }>(`/integrations/ai/leads/${leadId}/summary`, { method: "POST" }),
  aiDraft: (leadId: string, intent: string) =>
    request<{ draft: string }>(`/integrations/ai/leads/${leadId}/draft`, {
      method: "POST",
      body: JSON.stringify({ intent }),
    }),
  aiNextSteps: (leadId: string) =>
    request<{ next_steps: string[] }>(`/integrations/ai/leads/${leadId}/next-steps`, { method: "POST" }),
  sendEmail: (data: Record<string, unknown>) =>
    request("/integrations/email/send", { method: "POST", body: JSON.stringify(data) }),
  sendWhatsApp: (data: Record<string, unknown>) =>
    request("/integrations/whatsapp/send", { method: "POST", body: JSON.stringify(data) }),
};