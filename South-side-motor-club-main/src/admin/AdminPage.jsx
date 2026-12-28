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
    <Section className="!py-10 md:!py-14">
      <p className="eyebrow mb-3">Admin</p>
      <h1 className="font-display text-[clamp(1.9rem,5vw,3rem)] leading-none font-extrabold uppercase [font-stretch:115%]">
        Hello, {session.name}
      </h1>
      <p className="mt-3 mb-8 max-w-xl text-mute">Changes made here go live on the website straight away.</p>
      <Dashboard session={session} onLogout={() => save(null)} />
    </Section>
  );
}
