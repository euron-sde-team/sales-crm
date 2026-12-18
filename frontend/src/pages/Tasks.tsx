import { useEffect, useState } from "react";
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

  if (loading) return <div className="text-gray-400 p-4">Loading tasks...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Tasks</h2>

      <div className="flex gap-2 mb-4">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="New task..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
        <button onClick={addTask} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700">
          Add
        </button>
      </div>

      <div className="space-y-2">
        {tasks.length === 0 && <p className="text-gray-400 text-sm">No tasks</p>}
        {tasks
          .sort((a) => (a.status === "open" ? -1 : 1))
          .map((t) => (
            <div
              key={t.id}
              className={`bg-white rounded-xl border p-3 flex items-center gap-3 text-sm ${
                t.status === "done" ? "border-green-200 bg-green-50" : "border-gray-200"
              }`}
            >
              <input
                type="checkbox"
                checked={t.status === "done"}
                onChange={() => api.completeTask(t.id).then(load)}
                className="accent-green-600"
              />
              <span
                className={`flex-1 ${t.status === "done" ? "line-through text-gray-400" : "text-gray-700"}`}
              >
                {t.title}
              </span>
              {t.due_at && (
                <span className="text-xs text-gray-400">{new Date(t.due_at).toLocaleDateString()}</span>
              )}
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  t.status === "open"
                    ? "bg-blue-50 text-blue-700"
                    : "bg-green-50 text-green-700"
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