import { useState } from "react";
import Lightbox from "../components/Lightbox";
import PageHeader from "../components/PageHeader";
import { Button, Reveal, Section } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { safeColor, safeUrl } from "../lib/format";
import { sized } from "../lib/gallery";
import { FEATURED, useShape } from "../lib/shape";

const toRides = (rows) =>
  rows.map((r) => ({
    car: String(r.car || ""),
    owner: String(r.owner || ""),
    color: safeColor(r.color),
    note: String(r.note || ""),
    image: safeUrl(r.image),
  }));

// "Red · Exhaust, Alloys" -> separate tags
const tags = (note) => note.split(/[·,;]/).map((t) => t.trim()).filter(Boolean);

// One entry per owner, in the order they were added to the garage. Names match ignoring capitals and extra spaces.
function byOwner(rides) {
  const members = new Map();
  rides.forEach((r) => {
    const key = r.owner.trim().replace(/\s+/g, " ").toLowerCase();
    if (!members.has(key)) members.set(key, []);
    members.get(key).push(r);
  });
  return [...members.values()];
}

// Every typed word must appear somewhere in the text, ignoring capitals.
const matches = (text, words) => words.every((w) => text.toLowerCase().includes(w));

// Members whose name or vehicles match the search, keeping their own member number.
// `start` is the vehicle that matched, so the card opens on its photo.
function search(members, words) {
  return members.flatMap((vehicles, i) => {
    const text = (v) => `${v.owner} ${v.car} ${v.note}`;
    if (!matches(vehicles.map(text).join(" "), words)) return [];
    const start = vehicles.findIndex((v) => matches(text(v), words));
    return [{ vehicles, number: i + 1, start: Math.max(0, start) }];
  });
}

function MemberCard({ vehicles, number, start = 0, featured, onOpen }) {
  const [picked, setPicked] = useState(start);
  const ride = vehicles[picked] ?? vehicles[0];
  const [shape, onLoad] = useShape();
  const big = featured ? FEATURED[shape] : null;
  return (
    <article className={`group overflow-hidden rounded-3xl border border-line bg-card transition duration-300 hover:border-fg/30 ${big?.card ?? ""}`}>
      <div className={`relative overflow-hidden bg-bg ${big?.pic ?? ""} ${ride.image ? "" : "aspect-video"}`}>
        {ride.image ? (
          <button type="button" onClick={() => onOpen(ride)} aria-label={`View photo of ${ride.car}`} className="block w-full cursor-zoom-in">
            <img
              key={ride.image} src={sized(ride.image, featured ? 1600 : 900)} alt={ride.car} loading="lazy" onLoad={onLoad}
              className="block h-auto w-full"
            />
          </button>
        ) : (
          <div className="display grid h-full place-items-center text-2xl text-line">SOUTHSIDE</div>
        )}
        <span className="pointer-events-none absolute top-4 left-4 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-bold tracking-[0.2em] text-white backdrop-blur">
          MEMBER {String(number).padStart(2, "0")}
        </span>
      </div>
      {/* The stripe takes the car's own paint colour. */}
      <div className={`flex flex-col border-t-4 p-6 ${big ? `${big.body} ${big.side}` : ""}`} style={{ borderColor: ride.color }}>
        {featured && <p className="eyebrow mb-4">Featured member</p>}
        <h2 className={`font-display leading-none font-extrabold break-words uppercase [font-stretch:115%] ${featured ? "text-3xl md:text-4xl" : "text-2xl"}`}>
          {ride.car}
        </h2>
        {tags(ride.note).length > 0 && (
          <ul className="mt-5 mb-5 flex flex-wrap gap-2" aria-label="Build">
            {tags(ride.note).map((t, i) => (
              <li key={i} className="rounded-full border border-line px-3 py-1 text-xs font-bold text-fg/80">{t}</li>
            ))}
          </ul>
        )}
        {vehicles.length > 1 && (
          <div className="mt-3 mb-5">
            <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-mute uppercase">{vehicles.length} vehicles · tap to switch</p>
            <div className="flex flex-wrap gap-2">
              {vehicles.map((v, i) => (
                <button
                  key={i} type="button" onClick={() => setPicked(i)} aria-pressed={i === picked} aria-label={`Show ${v.car}`} title={v.car}
                  className={`h-14 w-20 cursor-pointer overflow-hidden rounded-lg border-2 bg-bg transition ${i === picked ? "border-brand" : "border-line opacity-60 hover:opacity-100"}`}
                >
                  {v.image
                    ? <img src={sized(v.image, 200)} alt="" loading="lazy" className="h-full w-full object-cover" />
                    : <span className="display text-sm text-mute">{i + 1}</span>}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className={`flex items-center gap-3 border-t border-line pt-5 ${vehicles.length > 1 ? "" : "mt-3"}`}>
          <span className="display grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand/15 text-lg text-brand" aria-hidden="true">
            {ride.owner.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-[11px] font-bold tracking-[0.2em] text-mute uppercase">Owner</span>
            <span className="block truncate font-bold">{ride.owner}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

export default function GaragePage() {
  const rides = useApi("action=garage", null, toRides);
  const [open, setOpen] = useState(null);
  const shots = rides?.filter((r) => r.image) ?? [];
  const members = byOwner(rides ?? []);
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  const results = search(members, words);
  // The big featured card is only for the full list; search results are all shown the same size.
  const grid = searching ? results : results.slice(1);

  return (
    <Section className="!pt-10">
      <PageHeader title="The member garage">The cars and bikes of Southside Motor Club, and the people who drive them.</PageHeader>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4 md:mb-10 md:py-5">
        <dl className="flex gap-5 md:gap-10">
          {[["Members", rides && members.length], ["Vehicles", rides?.length]].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-xs font-bold tracking-[0.2em] text-mute uppercase">{label}</dt>
              <dd className="display text-3xl">{value ?? "–"}</dd>
            </div>
          ))}
        </dl>
        <Button as="a" fill small href="#/join" className="shrink-0">Add your ride →</Button>
      </div>

      {rides === null && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="aspect-[3/4] rounded-3xl bg-card motion-safe:animate-pulse" />)}
        </div>
      )}
      {rides?.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line px-6 py-16 text-center">
          <p className="display text-2xl uppercase">The first spot is open</p>
          <p className="mt-3 text-mute">Apply to join and get your ride featured here.</p>
        </div>
      )}
      {members.length > 0 && (
        <>
          <div className="mb-8">
            <div className="relative md:max-w-md">
              <input
                type="search" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or car" aria-label="Search members by name or car" enterKeyHint="search"
                className="w-full rounded-full border border-line bg-card py-3 pr-12 pl-5 text-base outline-none transition placeholder:text-mute focus:border-brand [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-xl text-mute hover:text-fg">
                  ×
                </button>
              )}
            </div>
            <p className="mt-3 text-sm text-mute empty:hidden" role="status">
              {searching && results.length > 0 ? `${results.length} ${results.length === 1 ? "member" : "members"} found` : ""}
            </p>
          </div>

          {searching && results.length === 0 && (
            <div className="rounded-3xl border border-dashed border-line px-6 py-16 text-center">
              <p className="display text-2xl uppercase">No match found</p>
              <p className="mt-3 mb-6 text-mute">Try a member’s name or a car model.</p>
              <Button small onClick={() => setQuery("")}>Show everyone</Button>
            </div>
          )}

          {!searching && (
            <Reveal>
              <MemberCard vehicles={members[0]} number={1} featured onOpen={(r) => setOpen(shots.indexOf(r))} />
            </Reveal>
          )}
          {/* Columns let each card be as tall as its own photo, with no gaps. */}
          <div className={`gap-6 sm:columns-2 lg:columns-3 ${searching ? "" : "mt-6"}`}>
            {grid.map(({ vehicles, number, start }, i) => (
              <Reveal key={`${number}-${start}`} delay={(i % 3) * 90} className="mb-6 break-inside-avoid">
                <MemberCard vehicles={vehicles} number={number} start={start} onOpen={(r) => setOpen(shots.indexOf(r))} />
              </Reveal>
            ))}
          </div>
        </>
      )}
      {open !== null && shots[open] && (
        <Lightbox photos={shots.map((r) => r.image)} index={open} title={shots[open].car} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </Section>
  );
}
