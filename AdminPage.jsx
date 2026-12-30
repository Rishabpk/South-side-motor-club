import { useState } from "react";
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

  if (!session) return <Section><Login onLogin={save} /></Section>;

  return (
    <Section className="!pt-5 !pb-28 md:!pt-8 lg:!pb-16">
      <Dashboard session={session} onLogout={() => save(null)} />
    </Section>
  );
}
