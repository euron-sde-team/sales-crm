import { useEffect, useState } from "react";
import { api, type Contact } from "../api";

export function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listContacts().then((d) => setContacts(d.contacts)).finally(() => setLoading(false));
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    const d = await api.listContacts(search || undefined);
    setContacts(d.contacts);
    setLoading(false);
  };

  if (loading) return <div className="text-gray-400 p-4">Loading contacts...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Contacts</h2>
      <div className="flex gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search contacts..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
        <button onClick={handleSearch} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700">
          Search
        </button>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500 uppercase text-xs tracking-wider">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Title</th>
            </tr>
          </thead>
          <tbody>
            {contacts.length === 0 && (
              <tr><td colSpan={4} className="p-6 text-center text-gray-400">No contacts</td></tr>
            )}
            {contacts.map((c) => (
              <tr key={c.id} className="border-t border-gray-100">
                <td className="p-3 font-medium text-gray-700">
                  {c.first_name} {c.last_name ?? ""}
                </td>
                <td className="p-3 text-gray-500">{c.email ?? "—"}</td>
                <td className="p-3 text-gray-500">{c.phone ?? "—"}</td>
                <td className="p-3 text-gray-500">{c.title ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}