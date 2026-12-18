import { useEffect, useState } from "react";
import { Building2, Globe, Search, Briefcase } from "lucide-react";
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

  if (loading) return <div className="text-slate-400 p-4 animate-pulse">Loading companies...</div>;

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Companies</h2>
          <p className="text-sm text-slate-500 mt-0.5">{companies.length} total</p>
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search companies..."
          className="flex-1 border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <button
          onClick={handleSearch}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Search className="w-4 h-4" />
          Search
        </button>
      </div>

      {companies.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400 shadow-sm">
          <Building2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
          No companies
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-blue-200 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <Building2 className="w-[18px] h-[18px] text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-800">{c.name}</h3>
              </div>
              <div className="mt-3 space-y-1 text-xs">
                {c.domain && (
                  <p className="flex items-center gap-1.5 text-slate-500">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    {c.domain}
                  </p>
                )}
                {c.industry && (
                  <p className="flex items-center gap-1.5 text-slate-500">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    {c.industry}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}