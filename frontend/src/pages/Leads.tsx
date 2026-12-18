import { useEffect, useState } from "react";
import { api, type Lead } from "../api";

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listLeads().then((d) => setLeads(d.leads)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-400 p-4">Loading leads...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Leads</h2>
        <button
          onClick={() => window.location.hash = "#"}
          className="text-sm text-indigo-600 hover:text-indigo-800"
        >
          ← Dashboard
        </button>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500 uppercase text-xs tracking-wider">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Source</th>
              <th className="p-3">Status</th>
              <th className="p-3">Assigned</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr><td colSpan={5} className="p-6 text-center text-gray-400">No leads yet</td></tr>
            )}
            {leads.map((l) => (
              <tr
                key={l.id}
                className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                onClick={() => (window.location.hash = `leads/${l.id}`)}
              >
                <td className="p-3 font-medium text-gray-700">{l.name}</td>
                <td className="p-3 text-gray-500">{l.email ?? "—"}</td>
                <td className="p-3 capitalize">{l.source}</td>
                <td className="p-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      l.status === "new"
                        ? "bg-blue-50 text-blue-700"
                        : l.status === "contacted"
                          ? "bg-amber-50 text-amber-700"
                          : l.status === "converted"
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-50 text-gray-500"
                    }`}
                  >
                    {l.status}
                  </span>
                </td>
                <td className="p-3 text-gray-500">{l.assigned_to ? "Assigned" : "Unassigned"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}