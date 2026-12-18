import { useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, Mail, UserPlus } from "lucide-react";
import { api, type Lead } from "../api";

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listLeads().then((d) => setLeads(d.leads)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-400 p-4 animate-pulse">Loading leads...</div>;

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Leads</h2>
          <p className="text-sm text-slate-500 mt-0.5">{leads.length} total</p>
        </div>
        <button
          onClick={() => (window.location.hash = "#dashboard")}
          className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-slate-500 uppercase text-[11px] tracking-wider border-b border-slate-200">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Assigned</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  <UserPlus className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  No leads yet
                </td>
              </tr>
            )}
            {leads.map((l) => (
              <tr
                key={l.id}
                className="border-t border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => (window.location.hash = `leads/${l.id}`)}
              >
                <td className="px-4 py-3.5 font-medium text-slate-800">{l.name}</td>
                <td className="px-4 py-3.5 text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {l.email ?? "—"}
                  </span>
                </td>
                <td className="px-4 py-3.5 capitalize text-slate-600">{l.source}</td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={l.status} />
                </td>
                <td className="px-4 py-3.5 text-slate-500">{l.assigned_to ? "Assigned" : "Unassigned"}</td>
                <td className="px-4 py-3.5 text-right">
                  <ChevronRight className="w-4 h-4 text-slate-300 inline" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-blue-50 text-blue-700 ring-blue-200",
    contacted: "bg-amber-50 text-amber-700 ring-amber-200",
    qualified: "bg-sky-50 text-sky-700 ring-sky-200",
    converted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    lost: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset capitalize ${
        map[status] ?? "bg-slate-50 text-slate-500 ring-slate-200"
      }`}
    >
      {status}
    </span>
  );
}