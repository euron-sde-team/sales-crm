import type { ReactNode } from "react";

const NAV_ITEMS = [
  { label: "Dashboard", hash: "dashboard", icon: "📊" },
  { label: "Leads", hash: "leads", icon: "🎯" },
  { label: "Deals", hash: "deals", icon: "💰" },
  { label: "Contacts", hash: "contacts", icon: "👤" },
  { label: "Companies", hash: "companies", icon: "🏢" },
  { label: "Tasks", hash: "tasks", icon: "✅" },
] as const;

interface LayoutProps {
  current: string;
  onNav: (hash: string) => void;
  children: ReactNode;
}

export function Layout({ current, onNav, children }: LayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="px-4 py-5 border-b border-gray-100">
          <h1 className="text-lg font-bold text-indigo-700">Sales CRM</h1>
          <p className="text-xs text-gray-400 mt-1">Lead-to-Deal Workspace</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.hash}
              onClick={() => onNav(item.hash)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                current === item.hash
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
              }`}
            >
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100 text-xs text-gray-400">
          Built by{" "}
          <a
            href="https://euron.one/code-agent"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-500 hover:underline"
          >
            Euron Code
          </a>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}