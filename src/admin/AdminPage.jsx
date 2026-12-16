import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { Section } from "../components/ui";
import Dashboard from "./Dashboard";
import Login from "./Login";

const KEY = "ssmc-admin";
const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };

// The session lives in this tab only and ends when the tab closes.
export default function AdminPage() {
  const [session, setSession] = useState(load);
  const save = (next) => {
    setSession(next);
    try { next ? sessionStorage.setItem(KEY, JSON.stringify(next)) : sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  };

  return (
    <Section>
      <PageHeader title="Admin">{session ? `Signed in as ${session.name}.` : "Club admins only."}</PageHeader>
      {session ? <Dashboard session={session} onLogout={() => save(null)} /> : <Login onLogin={save} />}
    </Section>
  );
}
