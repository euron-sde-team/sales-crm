import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  FileText,
  Mail,
  Phone,
  StickyNote,
  CheckCircle2,
  Send,
  Lightbulb,
  ListTodo,
} from "lucide-react";
import { api, type Lead, type Activity } from "../api";
import { StatusBadge } from "./Leads";

export function LeadDetail({ id }: { id: string }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [noteBody, setNoteBody] = useState("");

  const refresh = () => {
    api.getLead(id).then((d) => setLead(d.lead));
    api.listActivities("lead", id).then((d) => setActivities(d.activities));
  };

  useEffect(() => {
    api.getLead(id).then((d) => setLead(d.lead)).finally(() => setLoading(false));
    api.listActivities("lead", id).then((d) => setActivities(d.activities));
  }, [id]);

  if (loading) return <div className="text-slate-400 p-4 animate-pulse">Loading lead...</div>;
  if (!lead) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">Lead not found</div>;

  const handleConvert = async () => {
    await api.convertLead(lead.id);
    refresh();
  };

  const handleAi = async (action: "summary" | "draft" | "next-steps") => {
    setAiResult(null);
    setAiLoading(true);
    try {
      if (action === "summary") {
        const r = await api.aiSummary(lead.id);
        setAiResult(r.summary);
      } else if (action === "draft") {
        const r = await api.aiDraft(lead.id, "follow_up");
        setAiResult(r.draft);
      } else {
        const r = await api.aiNextSteps(lead.id);
        setAiResult(r.next_steps.map((s) => `• ${s}`).join("\n"));
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleNote = async () => {
    if (!noteBody.trim()) return;
    await api.addNote("lead", lead.id, noteBody);
    setNoteBody("");
    refresh();
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <button
        onClick={() => (window.location.hash = "leads")}
        className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Leads
      </button>

      {/* Lead info */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">{lead.name}</h2>
            <div className="mt-1.5">
              <StatusBadge status={lead.status} />
            </div>
          </div>
          {!lead.converted_deal_id && (
            <button
              onClick={handleConvert}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              Convert to Deal
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <Info icon={Mail} label="Email" value={lead.email ?? "—"} />
          <Info icon={Phone} label="Phone" value={lead.phone ?? "—"} />
          <Info label="Source" value={lead.source} capitalize />
          <Info label="Score" value={lead.score != null ? String(lead.score) : "—"} />
          <Info label="Created" value={new Date(lead.created_at).toLocaleDateString()} />
        </div>
        {lead.message && (
          <div className="flex gap-2.5 p-4 bg-slate-50 rounded-lg text-sm text-slate-600 border border-slate-100">
            <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            {lead.message}
          </div>
        )}
        {lead.ai_summary && (
          <div className="flex gap-2.5 p-4 bg-blue-50 rounded-lg text-sm text-blue-800 border border-blue-100">
            <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            {lead.ai_summary}
          </div>
        )}
      </div>

      {/* AI tools */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-blue-600" />
          AI Assistant
        </h3>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => handleAi("summary")}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Summarise Lead
          </button>
          <button
            onClick={() => handleAi("draft")}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white text-sm font-medium rounded-lg hover:bg-sky-700 transition-colors"
          >
            <Send className="w-4 h-4" />
            Draft Reply
          </button>
          <button
            onClick={() => handleAi("next-steps")}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            Next Steps
          </button>
        </div>
        {aiLoading && <div className="mt-4 text-sm text-slate-400 animate-pulse">Generating...</div>}
        {aiResult && (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg text-sm text-slate-700 whitespace-pre-wrap border border-slate-100">
            {aiResult}
          </div>
        )}
      </div>

      {/* Add note */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-4">
          <StickyNote className="w-4 h-4 text-blue-600" />
          Add Note
        </h3>
        <div className="flex gap-2">
          <input
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleNote()}
            placeholder="Type a note..."
            className="flex-1 border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={handleNote}
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            Save
          </button>
        </div>
      </div>

      {/* Activity timeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-4">
          <ListTodo className="w-4 h-4 text-blue-600" />
          Activity Timeline
        </h3>
        {activities.length === 0 && <p className="text-slate-400 text-sm">No activities yet</p>}
        <div className="space-y-0.5">
          {activities.map((a) => (
            <div key={a.id} className="flex gap-3 text-sm py-2 border-b border-slate-50 last:border-0">
              <span className="text-slate-400 shrink-0 w-24 tabular-nums">
                {new Date(a.created_at).toLocaleDateString()}
              </span>
              <span className="font-medium capitalize text-blue-700 shrink-0 w-28">
                {a.type.replace(/_/g, " ")}
              </span>
              <span className="text-slate-600">{a.body ?? ""}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Info({
  icon: Icon,
  label,
  value,
  capitalize,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  capitalize?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
      <div>
        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">{label}</p>
        <p className={`text-slate-700 mt-0.5 ${capitalize ? "capitalize" : ""}`}>{value}</p>
      </div>
    </div>
  );
}