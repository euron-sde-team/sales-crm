import { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Leads } from "./pages/Leads";
import { LeadDetail } from "./pages/LeadDetail";
import { Deals } from "./pages/Deals";
import { Contacts } from "./pages/Contacts";
import { Companies } from "./pages/Companies";
import { Tasks } from "./pages/Tasks";

type Page =
  | { name: "dashboard" }
  | { name: "leads" }
  | { name: "lead"; id: string }
  | { name: "deals" }
  | { name: "contacts" }
  | { name: "companies" }
  | { name: "tasks" };

function parseHash(): Page {
  const h = window.location.hash.slice(1) || "/";
  if (h === "/leads" || h === "leads") return { name: "leads" };
  if (h.startsWith("/leads/") || h.startsWith("leads/"))
    return { name: "lead", id: h.split("/")[1] || h.split("/")[2] };
  if (h === "/deals" || h === "deals") return { name: "deals" };
  if (h === "/contacts" || h === "contacts") return { name: "contacts" };
  if (h === "/companies" || h === "companies") return { name: "companies" };
  if (h === "/tasks" || h === "tasks") return { name: "tasks" };
  return { name: "dashboard" };
}

export function App() {
  const [page, setPage] = useState<Page>(parseHash);

  useEffect(() => {
    const onHash = () => setPage(parseHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const nav = (path: string) => {
    window.location.hash = path;
  };

  return (
    <Layout current={page.name} onNav={nav}>
      {page.name === "dashboard" && <Dashboard />}
      {page.name === "leads" && <Leads />}
      {page.name === "lead" && <LeadDetail id={page.id} />}
      {page.name === "deals" && <Deals />}
      {page.name === "contacts" && <Contacts />}
      {page.name === "companies" && <Companies />}
      {page.name === "tasks" && <Tasks />}
    </Layout>
  );
}
