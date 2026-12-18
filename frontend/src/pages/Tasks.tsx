import { useEffect, useState } from "react";
import { Plus, CheckSquare, Square, ListTodo, CalendarDays } from "lucide-react";
import { api, type Task } from "../api";

export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => api.listTasks().then((d) => setTasks(d.tasks));
  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const addTask = async () => {
    if (!newTitle.trim()) return;
    await api.createTask({ title: newTitle.trim() });
    setNewTitle("");
    load();
  };

  if (loading) return <div className="text-slate-400 p-4 animate-pulse">Loading tasks...</div>;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Tasks</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {tasks.filter((t) => t.status === "open").length} open · {tasks.length} total
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="New task..."
          className="flex-1 border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <button
          onClick={addTask}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      <div className="space-y-2">
        {tasks.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400 shadow-sm">
            <ListTodo className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            No tasks
          </div>
        )}
        {tasks
          .sort((a) => (a.status === "open" ? -1 : 1))
          .map((t) => (
            <div
              key={t.id}
              className={`rounded-xl border p-4 flex items-center gap-3 text-sm shadow-sm transition-colors ${
                t.status === "done" ? "border-emerald-100 bg-emerald-50/40" : "border-slate-200 bg-white hover:border-blue-200"
              }`}
            >
              <button onClick={() => api.completeTask(t.id).then(load)} className="shrink-0">
                {t.status === "done" ? (
                  <CheckSquare className="w-[18px] h-[18px] text-emerald-600" />
                ) : (
                  <Square className="w-[18px] h-[18px] text-slate-300 hover:text-blue-500 transition-colors" />
                )}
              </button>
              <span
                className={`flex-1 ${t.status === "done" ? "line-through text-slate-400" : "text-slate-700"}`}
              >
                {t.title}
              </span>
              {t.due_at && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {new Date(t.due_at).toLocaleDateString()}
                </span>
              )}
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full ring-1 ring-inset ${
                  t.status === "open"
                    ? "bg-blue-50 text-blue-700 ring-blue-200"
                    : "bg-emerald-50 text-emerald-700 ring-emerald-200"
                }`}
              >
                {t.status}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}