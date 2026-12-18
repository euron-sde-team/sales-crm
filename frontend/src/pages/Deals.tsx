import { useEffect, useState } from "react";
import { ArrowRight, Briefcase, CircleCheck, CircleX } from "lucide-react";
import { api, type Deal, type Stage } from "../api";

export function Deals() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    Promise.all([api.listDeals(), api.listStages()])
      .then(([d, s]) => {
        setDeals(d.deals);
        setStages(s.stages);
      });

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-400 p-4 animate-pulse">Loading deals...</div>;

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Deals</h2>
          <p className="text-sm text-slate-500 mt-0.5">Pipeline board</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Briefcase className="w-4 h-4 text-blue-600" />
          {deals.filter((d) => d.status === "open").length} open
        </div>
      </div>

      {/* Pipeline board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter(
            (d) => d.stage_id === stage.id && d.status === "open"
          );
          const total = stageDeals.reduce((s, d) => s + parseFloat(d.value), 0);
          return (
            <div key={stage.id} className="min-w-[240px] flex-shrink-0">
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">{stage.name}</h3>
                  <span className="text-xs font-medium text-slate-400 bg-slate-100 rounded-full px-2 py-0.5 tabular-nums">
                    {stageDeals.length}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-400 tabular-nums">
                  ${total.toLocaleString()}
                </div>
                <div className="mt-3 space-y-2">
                  {stageDeals.length === 0 && (
                    <p className="text-xs text-slate-300 italic">No deals</p>
                  )}
                  {stageDeals.map((d) => (
                    <div
                      key={d.id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs hover:border-blue-200 transition-colors"
                    >
                      <p className="font-medium text-slate-800 truncate">{d.title}</p>
                      <p className="text-slate-500 mt-1 tabular-nums">
                        ${parseFloat(d.value).toLocaleString()}
                      </p>
                      {/* Move stage buttons */}
                      <div className="flex gap-1 mt-2.5 flex-wrap">
                        {stages
                          .filter(
                            (s) => s.id !== stage.id && !s.is_won && !s.is_lost
                          )
                          .slice(0, 3)
                          .map((s) => (
                            <button
                              key={s.id}
                              onClick={() => api.moveDealStage(d.id, s.id).then(load)}
                              className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-[10px] font-medium hover:bg-blue-100 transition-colors"
                            >
                              <ArrowRight className="w-2.5 h-2.5" />
                              {s.name}
                            </button>
                          ))}
                        {stages
                          .filter((s) => s.is_won || s.is_lost)
                          .map((s) => (
                            <button
                              key={s.id}
                              onClick={() => api.moveDealStage(d.id, s.id).then(load)}
                              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                                s.is_won
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                              }`}
                            >
                              {s.is_won ? (
                                <CircleCheck className="w-2.5 h-2.5" />
                              ) : (
                                <CircleX className="w-2.5 h-2.5" />
                              )}
                              {s.is_won ? "Won" : "Lost"}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}