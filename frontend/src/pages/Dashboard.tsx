import { useEffect, useState } from "react";
import {
  Users,
  TrendingUp,
  Percent,
  Wallet,
  BarChart3,
  GitBranch,
  Award,
  Activity,
} from "lucide-react";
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

  if (loading) return <Skeleton />;
  if (!stats)
    return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">Failed to load dashboard</div>;

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-0.5">Pipeline health at a glance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard icon={Users} label="Total Leads" value={stats.totalLeads} accent="blue" />
        <KpiCard icon={TrendingUp} label="New This Month" value={stats.newLeadsThisMonth} accent="sky" />
        <KpiCard icon={Percent} label="Conversion Rate" value={`${stats.conversionRate}%`} accent="emerald" />
        <KpiCard icon={Wallet} label="Pipeline Value" value={`$${stats.pipelineValue.toLocaleString()}`} accent="amber" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card icon={BarChart3} title="Leads by Source">
          {stats.leadsBySource.length === 0 && <p className="text-slate-400 text-sm">No data</p>}
          {stats.leadsBySource.map((s) => (
            <div key={s.source} className="flex justify-between items-center text-sm py-2 border-b border-slate-100 last:border-0">
              <span className="capitalize text-slate-600">{s.source}</span>
              <span className="font-semibold text-slate-800 tabular-nums">{s.count}</span>
            </div>
          ))}
        </Card>

        <Card icon={GitBranch} title="Deals by Stage">
          {stats.dealsByStage
            .filter((s) => s.count > 0)
            .map((s) => (
              <div key={s.stage} className="flex justify-between items-center text-sm py-2 border-b border-slate-100 last:border-0">
                <span className="text-slate-600">{s.stage}</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {s.count} — ${parseFloat(s.total_value).toLocaleString()}
                </span>
              </div>
            ))}
          {stats.dealsByStage.every((s) => s.count === 0) && (
            <p className="text-slate-400 text-sm">No deals yet</p>
          )}
        </Card>
      </div>

      <Card icon={Award} title="Rep Performance">
        {stats.repPerformance.length === 0 && <p className="text-slate-400 text-sm">No reps</p>}
        {stats.repPerformance.map((r) => (
          <div key={r.id} className="flex justify-between items-center text-sm py-2.5 border-b border-slate-100 last:border-0">
            <span className="font-medium text-slate-700">{r.name}</span>
            <span className="text-slate-500 tabular-nums">
              {r.leadsAssigned} leads · {r.dealsWon} won · ${parseFloat(r.totalWonValue).toLocaleString()}
            </span>
          </div>
        ))}
      </Card>

      <Card icon={Activity} title="Recent Activity">
        {stats.recentActivity.length === 0 && <p className="text-slate-400 text-sm">No activity yet</p>}
        <div className="max-h-64 overflow-y-auto space-y-1">
          {stats.recentActivity.slice(0, 20).map((a, i) => (
            <div key={i} className="text-xs flex gap-3 py-1.5 border-b border-slate-50 last:border-0">
              <span className="text-slate-400 shrink-0 w-24 tabular-nums">
                {new Date(a.created_at).toLocaleDateString()}
              </span>
              <span className="font-medium text-blue-700 capitalize shrink-0 w-28">
                {a.type.replace(/_/g, " ")}
              </span>
              <span className="text-slate-600 truncate">{(a.body ?? "").slice(0, 80)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  accent: string;
}) {
  const accentMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    sky: "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${accentMap[accent] ?? "bg-slate-50 text-slate-600"}`}>
        <Icon className="w-[18px] h-[18px]" />
      </div>
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mt-3">{label}</p>
      <p className="text-2xl font-semibold text-slate-900 mt-0.5 tabular-nums">{value}</p>
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-blue-600" />
        {title}
      </h3>
      {children}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6 max-w-6xl animate-pulse">
      <div className="h-8 w-48 bg-slate-200 rounded-lg" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 bg-slate-200 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="h-48 bg-slate-200 rounded-xl" />
        <div className="h-48 bg-slate-200 rounded-xl" />
      </div>
    </div>
  );
}