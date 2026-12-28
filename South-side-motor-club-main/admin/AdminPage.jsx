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

  return (
    <Section>
      <h1 className="font-display text-[clamp(2.2rem,7vw,4.5rem)] leading-none font-extrabold uppercase [font-stretch:120%]">Admin</h1>
      <p className="mt-3 mb-10 max-w-xl text-mute">
        {session ? `Signed in as ${session.name}. Changes here go live on the website straight away.` : "Club admins only."}
      </p>
      {session ? <Dashboard session={session} onLogout={() => save(null)} /> : <Login onLogin={save} />}
    </Section>
  );
}
