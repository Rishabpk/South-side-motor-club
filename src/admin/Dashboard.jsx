import { useEffect, useState } from "react";
import { Button } from "../components/ui";
import { ADMIN_URL, FEATURES } from "../config";
import { adminCall } from "../lib/api";
import { safeUrl } from "../lib/format";
import GalleryPanel from "./GalleryPanel";
import HeroPanel from "./HeroPanel";
import Panel from "./Panel";
import { PANELS } from "./panels";

// What needs attention, worked out from each tab's rows.
const STATS = [
  { tab: "Applications", label: "New applications", count: (rows) => rows.filter((r) => !r.status || r.status === "pending").length, hot: true },
  { tab: "Events", label: "Live events", count: (rows) => rows.filter((r) => r.show !== "no").length },
  { tab: "Garage", label: "In the garage", count: (rows) => rows.filter((r) => r.approved === "yes").length },
];

// Reloads the numbers whenever the admin switches tab, so they stay roughly fresh.
function useStats(session, tab) {
  const [stats, setStats] = useState({});
  useEffect(() => {
    let live = true;
    STATS.forEach(async (s) => {
      try {
        const r = await adminCall({ name: session.name, code: session.code, tab: s.tab, op: "list" });
        if (live && r.rows) setStats((prev) => ({ ...prev, [s.tab]: s.count(r.rows) }));
      } catch { /* the numbers are optional */ }
    });
    return () => { live = false; };
  }, [session, tab]);
  return stats;
}

export default function Dashboard({ session, onLogout }) {
  const tabs = PANELS.filter((p) => !p.ticketing || FEATURES.ticketing);
  const [tab, setTab] = useState(tabs[0].tab);
  const stats = useStats(session, tab);
  const sheet = safeUrl(ADMIN_URL);

  return (
    <div>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {STATS.map((s) => (
          <button
            key={s.tab} type="button" onClick={() => setTab(s.tab)}
            className={`rounded-2xl border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-brand/60 ${s.hot && stats[s.tab] > 0 ? "border-brand/50" : "border-line"}`}
          >
            <span className="text-sm text-mute">{s.label}</span>
            <span className="display mt-2 block text-4xl">{stats[s.tab] ?? "–"}</span>
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-line pb-4" role="tablist">
        {tabs.map((p) => (
          <button
            key={p.tab} role="tab" aria-selected={p.tab === tab} onClick={() => setTab(p.tab)}
            className={`cursor-pointer rounded-full px-5 py-2 text-sm font-bold transition ${p.tab === tab ? "bg-fg text-bg" : "border border-line text-fg/80 hover:border-fg/50"}`}
          >
            {p.label}
            {p.tab === "Applications" && stats.Applications > 0 && (
              <span className="ml-2 rounded-full bg-brand px-1.5 py-0.5 text-[10px] text-white">{stats.Applications}</span>
            )}
          </button>
        ))}
        <span className="ml-auto flex gap-2">
          {sheet && <Button as="a" small href={sheet} target="_blank" rel="noopener">Open sheet</Button>}
          <Button small onClick={onLogout}>Sign out</Button>
        </span>
      </div>
      {tab === "Hero"
        ? <HeroPanel session={session} onLogout={onLogout} />
        : tab === "Gallery" ? <GalleryPanel session={session} onLogout={onLogout} />
        : <Panel key={tab} panel={tabs.find((p) => p.tab === tab)} session={session} onLogout={onLogout} />}
    </div>
  );
}
