import { useEffect, useState } from "react";
import { api, type DashboardStats } from "../api";

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboard()
      .then((d) => setStats(d.stats))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-400 p-4">Loading dashboard...</div>;
  if (!stats) return <div className="text-red-500">Failed to load dashboard</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Total Leads" value={stats.totalLeads} color="indigo" />
        <KpiCard label="New This Month" value={stats.newLeadsThisMonth} color="blue" />
        <KpiCard label="Conversion Rate" value={`${stats.conversionRate}%`} color="green" />
        <KpiCard label="Pipeline Value" value={`$${stats.pipelineValue.toLocaleString()}`} color="amber" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Leads by source */}
        <Card title="Leads by Source">
          {stats.leadsBySource.length === 0 && <p className="text-gray-400 text-sm">No data</p>}
          {stats.leadsBySource.map((s) => (
            <div key={s.source} className="flex justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
              <span className="capitalize text-gray-600">{s.source}</span>
              <span className="font-semibold text-gray-800">{s.count}</span>
            </div>
          ))}
        </Card>

        {/* Deals by stage */}
        <Card title="Deals by Stage">
          {stats.dealsByStage
            .filter((s) => s.count > 0)
            .map((s) => (
              <div key={s.stage} className="flex justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                <span className="text-gray-600">{s.stage}</span>
                <span className="font-semibold">
                  {s.count} — ${parseFloat(s.total_value).toLocaleString()}
                </span>
              </div>
            ))}
          {stats.dealsByStage.every((s) => s.count === 0) && (
            <p className="text-gray-400 text-sm">No deals yet</p>
          )}
        </Card>
      </div>

      {/* Rep performance */}
      <Card title="Rep Performance">
        {stats.repPerformance.length === 0 && <p className="text-gray-400 text-sm">No reps</p>}
        {stats.repPerformance.map((r) => (
          <div
            key={r.id}
            className="flex justify-between text-sm py-2 border-b border-gray-100 last:border-0"
          >
            <span className="font-medium text-gray-700">{r.name}</span>
            <span className="text-gray-500">
              {r.leadsAssigned} leads · {r.dealsWon} won · ${parseFloat(r.totalWonValue).toLocaleString()}
            </span>
          </div>
        ))}
      </Card>

      {/* Recent activity */}
      <Card title="Recent Activity">
        {stats.recentActivity.length === 0 && <p className="text-gray-400 text-sm">No activity yet</p>}
        <div className="max-h-64 overflow-y-auto space-y-2">
          {stats.recentActivity.slice(0, 20).map((a) => (
            <div key={a.created_at + a.type} className="text-xs text-gray-500 flex gap-2">
              <span className="text-indigo-400 shrink-0 w-20">{new Date(a.created_at).toLocaleDateString()}</span>
              <span className="font-medium shrink-0">{a.type.replace(/_/g, " ")}</span>
              <span className="truncate">{(a.body ?? "").slice(0, 80)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function KpiCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    green: "bg-green-50 text-green-700 border-green-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color] ?? "bg-white text-gray-800"}`}>
      <p className="text-xs uppercase tracking-wider opacity-70">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">{title}</h3>
      {children}
    </div>
  );
}