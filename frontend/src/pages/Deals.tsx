import { useEffect, useState } from "react";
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

  if (loading) return <div className="text-gray-400 p-4">Loading deals...</div>;

  const stageMap = new Map(stages.map((s) => [s.id, s.name]));

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Deals</h2>

      {/* Pipeline board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter(
            (d) => d.stage_id === stage.id && d.status === "open"
          );
          const total = stageDeals.reduce((s, d) => s + parseFloat(d.value), 0);
          return (
            <div key={stage.id} className="min-w-[220px] flex-shrink-0">
              <div className="bg-white rounded-xl border border-gray-200 p-3">
                <h3 className="text-sm font-semibold text-gray-600 flex justify-between">
                  <span>{stage.name}</span>
                  <span className="text-gray-400">${total.toLocaleString()}</span>
                </h3>
                <div className="mt-3 space-y-2">
                  {stageDeals.length === 0 && (
                    <p className="text-xs text-gray-300 italic">No deals</p>
                  )}
                  {stageDeals.map((d) => (
                    <div
                      key={d.id}
                      className="p-2 bg-gray-50 rounded-lg border border-gray-100 text-xs"
                    >
                      <p className="font-medium text-gray-700 truncate">{d.title}</p>
                      <p className="text-gray-500 mt-1">
                        ${parseFloat(d.value).toLocaleString()}
                      </p>
                      {/* Move stage buttons */}
                      <div className="flex gap-1 mt-2">
                        {stages
                          .filter(
                            (s) => s.id !== stage.id && !s.is_won && !s.is_lost
                          )
                          .slice(0, 3)
                          .map((s) => (
                            <button
                              key={s.id}
                              onClick={() =>
                                api.moveDealStage(d.id, s.id).then(load)
                              }
                              className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[10px] hover:bg-indigo-200"
                            >
                              → {s.name}
                            </button>
                          ))}
                        {stages
                          .filter((s) => s.is_won || s.is_lost)
                          .map((s) => (
                            <button
                              key={s.id}
                              onClick={() =>
                                api.moveDealStage(d.id, s.id).then(load)
                              }
                              className={`px-1.5 py-0.5 rounded text-[10px] ${
                                s.is_won
                                  ? "bg-green-100 text-green-700 hover:bg-green-200"
                                  : "bg-red-100 text-red-700 hover:bg-red-200"
                              }`}
                            >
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