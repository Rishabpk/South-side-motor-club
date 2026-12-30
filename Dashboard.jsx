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

// Line icons for the menu, one per tab.
const ICONS = {
  Applications: "M9 4h6v3H9zM7 5H5v15h14V5h-2M9 12h6M9 16h4",
  Garage: "M5 11l2-5h10l2 5M3 11h18v6H3zM6 17v2M18 17v2M7 14h.01M17 14h.01",
  Events: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  Hero: "M3 6h12v12H3zM15 10l6-3v10l-6-3",
  Gallery: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
  Bookings: "M4 7h16v4a2 2 0 0 0 0 4v2H4v-2a2 2 0 0 0 0-4z",
};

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
  const open = (next) => { setTab(next); window.scrollTo(0, 0); };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display truncate text-2xl font-extrabold uppercase [font-stretch:110%] md:text-3xl">Hello, {session.name}</h1>
          <p className="text-sm text-mute">Changes go live straight away.</p>
        </div>
        <span className="flex shrink-0 gap-2">
          {sheet && <Button as="a" small href={sheet} target="_blank" rel="noopener">Open sheet</Button>}
          <Button small onClick={onLogout}>Sign out</Button>
        </span>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-2 md:gap-4">
        {STATS.map((s) => (
          <button
            key={s.tab} type="button" onClick={() => open(s.tab)}
            className={`flex cursor-pointer flex-col justify-between rounded-2xl border bg-card p-3 text-left transition hover:border-brand/60 md:p-5 ${s.hot && stats[s.tab] > 0 ? "border-brand/50" : "border-line"}`}
          >
            <span className="text-xs leading-tight text-mute md:text-sm">{s.label}</span>
            <span className="display mt-2 block text-2xl md:text-4xl">{stats[s.tab] ?? "–"}</span>
          </button>
        ))}
      </div>

      <div className="lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:items-start lg:gap-8">
        {/* A bar along the bottom on phones, a side menu on computers. */}
        <div
          role="tablist" aria-label="Admin sections"
          className="fixed inset-x-0 bottom-0 z-30 grid auto-cols-fr grid-flow-col border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:sticky lg:top-24 lg:bottom-auto lg:grid-flow-row lg:gap-1 lg:rounded-2xl lg:border lg:bg-card lg:p-2"
        >
          {tabs.map((p) => (
            <button
              key={p.tab} type="button" role="tab" aria-selected={p.tab === tab} aria-label={p.label} onClick={() => open(p.tab)}
              className="relative flex cursor-pointer flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-bold text-mute transition hover:text-fg aria-selected:text-brand lg:flex-row lg:gap-3 lg:rounded-xl lg:px-4 lg:py-3 lg:text-sm lg:aria-selected:bg-brand lg:aria-selected:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={ICONS[p.tab]} />
              </svg>
              <span className="lg:hidden">{p.short || p.label}</span>
              <span className="hidden lg:inline">{p.label}</span>
              {p.tab === "Applications" && stats.Applications > 0 && (
                <span className="absolute top-1 left-1/2 ml-1.5 rounded-full bg-brand px-1.5 text-[10px] leading-4 text-white lg:static lg:ml-auto lg:bg-white lg:text-brand">{stats.Applications}</span>
              )}
            </button>
          ))}
        </div>

        <div className="min-w-0">
      {tab === "Hero"
        ? <HeroPanel session={session} onLogout={onLogout} />
        : tab === "Gallery" ? <GalleryPanel session={session} onLogout={onLogout} />
        : <Panel key={tab} panel={tabs.find((p) => p.tab === tab)} session={session} onLogout={onLogout} />}
        </div>
      </div>
    </div>
  );
}
