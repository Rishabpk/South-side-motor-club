import { useEffect, useRef, useState } from "react";
import { FEATURES, INSTAGRAM } from "../config";
import { useEvents } from "../hooks/useEvents";
import { useStored } from "../hooks/useStored";
import { formatWhen, inr } from "../lib/format";
import BookingPanel from "./BookingPanel";
import { Button, H2, PinIcon, Reveal, Section } from "./ui";

// "Wed, 23 Dec 2026, 12:57 PM" -> { day: "23", mon: "Dec" } for the date badge on the photo.
const dateChip = (when) => {
  const m = formatWhen(when).match(/(\d{1,2})\s+([A-Za-z]{3})/);
  return m ? { day: m[1], mon: m[2] } : null;
};

// Photo first. When the card is hovered (desktop) or held down (mobile), the video fades in and plays smoothly.
function Media({ event: e, hot, featured }) {
  const video = useRef(null);
  const [broken, setBroken] = useState(false);
  const clip = e.video && !broken;
  const chip = dateChip(e.when);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true; // browsers require muted video for autoplay
    if (hot) {
      v.play().catch(() => {});
      return;
    }
    v.pause();
    const reset = setTimeout(() => {
      if (video.current) video.current.currentTime = 0;
    }, 300); // wait for fade-out before resetting to frame 0
    return () => clearTimeout(reset);
  }, [hot]);

  return (
    <div className={`relative aspect-video overflow-hidden bg-line ${featured ? "lg:aspect-auto lg:min-h-[340px] lg:w-[56%]" : ""}`}>
      {e.image && (
        <img
          src={e.image} alt="" loading="lazy" decoding="async" draggable={false}
          className="h-full w-full object-cover transition duration-700 group-data-[hot=true]:scale-105"
          onError={(ev) => { ev.currentTarget.style.display = "none"; }}
        />
      )}
      {!e.image && !clip && (
        <div className="display grid h-full place-items-center bg-[radial-gradient(70%_80%_at_50%_0%,rgba(229,50,45,.25),transparent_70%)] text-3xl text-mute">
          SOUTHSIDE
        </div>
      )}
      {clip && (
        <video
          ref={video} src={e.video} poster={e.image || undefined} muted loop playsInline preload="auto" aria-hidden="true"
          onError={() => setBroken(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${hot || !e.image ? "opacity-100" : "opacity-0"}`}
        />
      )}
      {/* Fades the bottom of the photo into the card so the text below sits cleanly. */}
      <div className={`pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--card),transparent_45%)] ${featured ? "lg:bg-[linear-gradient(to_right,transparent_55%,var(--card))]" : ""}`} aria-hidden="true" />
      <span className="absolute top-3 left-3 rounded-full bg-brand px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">{e.kind}</span>
      {chip && (
        <span className="absolute top-3 right-3 rounded-xl border border-white/10 bg-black/55 px-3 py-1.5 text-center leading-none backdrop-blur-md">
          <span className="display block text-xl">{chip.day}</span>
          <span className="mt-1 block text-[10px] font-bold tracking-widest text-accent uppercase">{chip.mon}</span>
        </span>
      )}
    </div>
  );
}

function EventCard({ event: e, ticketing, onBook, featured }) {
  const [hot, setHot] = useState(false);
  const heldAt = useRef(0);

  const touch = (ev) => ev.pointerType === "touch";
  const press = (ev) => {
    if (touch(ev)) {
      heldAt.current = Date.now();
      setHot(true);
    }
  };
  const release = (ev) => {
    if (!touch(ev)) return;
    setHot(false);
    setTimeout(() => {
      heldAt.current = 0;
    }, 400);
  };

  const drive = e.kind === "Drive";
  const place = drive ? e.place.name && `Meet at ${e.place.name}` : e.place.name;
  const route = drive ? [e.start.name, e.end.name].filter(Boolean).join(" → ") : "";
  const label = e.price ? "Buy tickets" : "Book a spot";

  return (
    <article
      data-hot={hot}
      onPointerEnter={(ev) => { if (!touch(ev)) setHot(true); }}
      onPointerLeave={(ev) => { if (!touch(ev)) setHot(false); }}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onFocus={(ev) => { if (ev.target.matches(":focus-visible")) setHot(true); }}
      onBlur={() => setHot(false)}
      onClickCapture={(ev) => {
        if (heldAt.current && Date.now() - heldAt.current > 300) {
          ev.preventDefault();
          ev.stopPropagation();
        }
      }}
      onContextMenu={(ev) => { if (touch(ev) || heldAt.current) ev.preventDefault(); }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-300 select-none [-webkit-touch-callout:none] motion-safe:data-[hot=true]:z-10 motion-safe:data-[hot=true]:scale-[1.03] motion-safe:data-[hot=true]:border-brand/60 motion-safe:data-[hot=true]:shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)] ${featured ? "lg:flex-row" : ""}`}
    >
      <Media event={e} hot={hot} featured={featured} />
      <div className={`flex flex-1 flex-col gap-2 p-6 ${featured ? "lg:justify-center lg:p-10" : ""}`}>
        {featured && <p className="eyebrow mb-1">Next up</p>}
        <h3 className={`font-display font-extrabold [font-stretch:110%] ${featured ? "text-3xl md:text-4xl" : "text-2xl"}`}>
          <a href={`#/event/${e.id}`} draggable={false} className="after:absolute after:inset-0">{e.title}</a>
        </h3>
        {place && (
          <p className="flex items-start gap-1.5 font-medium">
            <PinIcon />
            {place}
          </p>
        )}
        <p className="text-mute">
          {formatWhen(e.when)}
          {e.area && <span className="font-bold text-fg"> · {e.area}</span>}
        </p>
        {route && <p className="text-sm text-mute">{route}</p>}
        <div className="relative z-10 mt-auto flex items-center justify-between gap-4 pt-4">
          <Button as="a" small href={`#/event/${e.id}`}>More info →</Button>
          {ticketing && (
            <span className="flex items-center gap-3">
              <span className="font-display text-xl font-extrabold">{inr(e.price)}</span>
              <Button fill small onClick={() => onBook(e)}>{label}</Button>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Events({ notify }) {
  const ticketing = FEATURES.ticketing;
  const events = useEvents();
  const [picked, setPicked] = useState(null);
  const [tickets, saveTickets] = useStored("ssmc-tix");

  const booked = (ticket) => {
    saveTickets([ticket, ...tickets].slice(0, 10));
    setPicked(null);
  };

  return (
    <Section id="events" className="border-t border-line bg-[radial-gradient(60%_40%_at_100%_0%,rgba(229,50,45,.08),transparent_70%)]">
      <Reveal>
        <H2 eyebrow="On the calendar">{ticketing ? "Book an event" : "Upcoming events"}</H2>
      </Reveal>

      {events === null && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[4/3] rounded-2xl bg-line motion-safe:animate-pulse" />
          ))}
        </div>
      )}

      {events?.length === 0 && (
        <Reveal className="rounded-2xl border border-dashed border-line bg-card/50 px-6 py-16 text-center">
          <p className="display text-3xl uppercase md:text-4xl">No events scheduled</p>
          <p className="mx-auto mt-3 max-w-sm text-mute">New drives and meets are announced here first, and on Instagram.</p>
          <Button as="a" href={INSTAGRAM} target="_blank" rel="noopener" className="mt-6">Follow on Instagram ↗</Button>
        </Reveal>
      )}

      {events?.length > 0 && (
        <div className="flex flex-wrap justify-center gap-6">
          {events.map((e, i) => {
            // Widths for 1, 2 and 3 columns. The first event is wider on laptops, and a short last row stays centred.
            const featured = i === 0;
            const width = featured
              ? (events.length === 1 ? "w-full" : "w-full lg:w-[calc(66.666%-8px)]")
              : "w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]";
            return (
              <Reveal key={e.id || e.title + e.when} delay={(i % 3) * 100} className={width}>
                <EventCard event={e} ticketing={ticketing} onBook={setPicked} featured={featured} />
              </Reveal>
            );
          })}
        </div>
      )}

      {ticketing && picked && (
        <BookingPanel key={picked.title} event={picked} onClose={() => setPicked(null)} onBooked={booked} notify={notify} />
      )}

      {ticketing && tickets.length > 0 && (
        <div className="mt-8">
          <h3 className="font-display text-2xl font-extrabold">Your tickets</h3>
          {tickets.map((t) => (
            <div key={t.code} className="mt-3 rounded-xl border-2 border-dashed border-accent bg-card p-4">
              <div className="font-display text-3xl font-extrabold tracking-widest">{t.code}</div>
              <div>{t.event} · {t.qty} ticket{t.qty > 1 ? "s" : ""} · {inr(t.total)}</div>
              <small className="text-mute">Show this code at the entry. Staff confirm payment at check-in.</small>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
