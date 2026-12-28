import { useState } from "react";
import { Button } from "../components/ui";
import { ADMIN_URL, FEATURES } from "../config";
import { safeUrl } from "../lib/format";
import Panel from "./Panel";
import { PANELS } from "./panels";

export default function Dashboard({ session, onLogout }) {
  const tabs = PANELS.filter((p) => !p.ticketing || FEATURES.ticketing);
  const [tab, setTab] = useState(tabs[0].tab);
  const sheet = safeUrl(ADMIN_URL);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2" role="tablist">
        {tabs.map((p) => (
          <button
            key={p.tab} role="tab" aria-selected={p.tab === tab} onClick={() => setTab(p.tab)}
            className={`cursor-pointer rounded-sm border-2 px-4 py-2 font-bold ${p.tab === tab ? "border-fg bg-fg text-bg" : "border-line"}`}
          >
            {p.label}
          </button>
        ))}
        <span className="ml-auto flex gap-2">
          {sheet && <Button as="a" small href={sheet} target="_blank" rel="noopener">Open sheet</Button>}
          <Button small onClick={onLogout}>Sign out</Button>
        </span>
      </div>
      <Panel key={tab} panel={tabs.find((p) => p.tab === tab)} session={session} onLogout={onLogout} />
    </div>
  );
}
