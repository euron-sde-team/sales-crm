import { useEffect, useState } from "react";
import { api, type Lead, type Activity } from "../api";

export function LeadDetail({ id }: { id: string }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [aiResult, setAiResult] = useState<string | null>(null);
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

  if (loading) return <div className="text-gray-400 p-4">Loading lead...</div>;
  if (!lead) return <div className="text-red-500">Lead not found</div>;

  const handleConvert = async () => {
    await api.convertLead(lead.id);
    refresh();
  };

  const handleAi = async (action: "summary" | "draft" | "next-steps") => {
    setAiResult(null);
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
  };

  const handleNote = async () => {
    if (!noteBody.trim()) return;
    await api.addNote("lead", lead.id, noteBody);
    setNoteBody("");
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => (window.location.hash = "leads")} className="text-sm text-indigo-600">← Leads</button>
      </div>

      {/* Lead info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <h2 className="text-xl font-bold text-gray-800">{lead.name}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <Info label="Email" value={lead.email ?? "—"} />
          <Info label="Phone" value={lead.phone ?? "—"} />
          <Info label="Source" value={lead.source} />
          <Info label="Status" value={lead.status} />
          <Info label="Score" value={lead.score != null ? String(lead.score) : "—"} />
          <Info label="Created" value={new Date(lead.created_at).toLocaleDateString()} />
        </div>
        {lead.message && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
            <strong>Message:</strong> {lead.message}
          </div>
        )}
        {lead.ai_summary && (
          <div className="mt-2 p-3 bg-indigo-50 rounded-lg text-sm text-indigo-700">
            <strong>AI Summary:</strong> {lead.ai_summary}
          </div>
        )}
        <div className="flex gap-2 pt-2">
          {!lead.converted_deal_id && (
            <button onClick={handleConvert} className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
              Convert to Deal
            </button>
          )}
        </div>
      </div>

      {/* AI tools */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">AI Assistant</h3>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => handleAi("summary")} className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700">
            Summarise Lead
          </button>
          <button onClick={() => handleAi("draft")} className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
            Draft Reply
          </button>
          <button onClick={() => handleAi("next-steps")} className="px-3 py-1.5 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700">
            Next Steps
          </button>
        </div>
        {aiResult && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">
            {aiResult}
          </div>
        )}
      </div>

      {/* Add note */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">Add Note</h3>
        <div className="flex gap-2">
          <input
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder="Type a note..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
          />
          <button onClick={handleNote} className="px-3 py-1.5 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900">
            Save
          </button>
        </div>
      </div>

      {/* Activity timeline */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">Activity Timeline</h3>
        {activities.length === 0 && <p className="text-gray-400 text-sm">No activities yet</p>}
        <div className="space-y-3">
          {activities.map((a) => (
            <div key={a.id} className="flex gap-3 text-sm">
              <span className="text-gray-400 shrink-0 w-24">
                {new Date(a.created_at).toLocaleDateString()}
              </span>
              <span className="font-medium capitalize text-indigo-600 shrink-0 w-28">
                {a.type.replace(/_/g, " ")}
              </span>
              <span className="text-gray-600">{a.body ?? ""}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400 uppercase">{label}</p>
      <p className="text-gray-700">{value}</p>
    </div>
  );
}