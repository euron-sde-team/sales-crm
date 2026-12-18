import type { ReactNode } from "react";
import {
  LayoutDashboard,
  Target,
  Briefcase,
  Users,
  Building2,
  CheckSquare,
  Sparkles,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", hash: "dashboard", icon: LayoutDashboard },
  { label: "Leads", hash: "leads", icon: Target },
  { label: "Deals", hash: "deals", icon: Briefcase },
  { label: "Contacts", hash: "contacts", icon: Users },
  { label: "Companies", hash: "companies", icon: Building2 },
  { label: "Tasks", hash: "tasks", icon: CheckSquare },
] as const;

interface LayoutProps {
  current: string;
  onNav: (hash: string) => void;
  children: ReactNode;
}

export function Layout({ current, onNav, children }: LayoutProps) {
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 flex flex-col shrink-0">
        <div className="px-5 py-6 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Briefcase className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-white tracking-tight">Sales CRM</h1>
              <p className="text-[11px] text-slate-400">Lead-to-Deal Workspace</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = current === item.hash;
            return (
              <button
                key={item.hash}
                onClick={() => onNav(item.hash)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-600/15 text-blue-400 border-l-2 border-blue-500"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200 border-l-2 border-transparent"
                }`}
              >
                <Icon className={`w-[18px] h-[18px] ${active ? "text-blue-400" : "text-slate-500"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <a
            href="https://euron.one/code-agent"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Built by Euron Code
          </a>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}