import { useEffect, useState } from "react";
import { api, type Company } from "../api";

export function Companies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listCompanies().then((d) => setCompanies(d.companies)).finally(() => setLoading(false));
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    const d = await api.listCompanies(search || undefined);
    setCompanies(d.companies);
    setLoading(false);
  };

  if (loading) return <div className="text-gray-400 p-4">Loading companies...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Companies</h2>
      <div className="flex gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search companies..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
        <button onClick={handleSearch} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700">
          Search
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {companies.length === 0 && <p className="text-gray-400">No companies</p>}
        {companies.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-700">{c.name}</h3>
            {c.domain && <p className="text-xs text-gray-400 mt-1">{c.domain}</p>}
            {c.industry && <p className="text-xs text-gray-500 mt-1">{c.industry}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}