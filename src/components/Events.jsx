import { useState } from "react";
import { FEATURES } from "../config";
import { useApi } from "../hooks/useApi";
import { useStored } from "../hooks/useStored";
import { hasApi } from "../lib/api";
import { formatWhen, inr, safeUrl } from "../lib/format";
import BookingPanel from "./BookingPanel";
import { Button, H2, Section } from "./ui";

const toEvents = (rows) =>
  rows.map((r) => ({
    title: String(r.title),
    kind: String(r.kind || ""),
    when: r.when,
    where: String(r.where || ""),
    price: Number(r.price) || 0,
    url: safeUrl(r.url),
    image: safeUrl(r.image),
    video: safeUrl(r.video),
    description: String(r.description || ""),
  }));

function drivePreviewUrl(url) {
  const m = /(?:drive\.google\.com\/(?:file\/d\/|uc\?.*id=))([a-zA-Z0-9_-]+)/.exec(url);
  return m ? ["https://drive.", "google.com", "/file/d/", m[1], "/preview?autoplay=1&mute=1"].join("") : "";
}

function EventCard({ event: e, children }) {
  const [hovered, setHovered] = useState(false);
  const driveEmbed = e.video ? drivePreviewUrl(e.video) : "";
  const showVideo = Boolean(e.video) && (hovered || !e.image);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex flex-col overflow-hidden border border-line bg-card transition-all duration-300 ease-out hover:z-10 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-2xl"
    >
      <div className="relative aspect-video overflow-hidden bg-line">
        {showVideo ? (
          driveEmbed ? (
            <iframe
              src={driveEmbed}
              title={e.title}
              allow="autoplay; encrypted-media"
              className="h-full w-full border-0"
            />
          ) : (
            <video
              src={e.video}
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          )
        ) : e.image ? (
          <img
            src={e.image}
            alt={e.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300"
            onError={(ev) => { ev.currentTarget.style.display = "none"; }}
          />
        ) : (
          <div className="display grid h-full place-items-center text-3xl text-mute">SOUTHSIDE</div>
        )}
        {e.kind && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-sm bg-brand px-2 py-1 text-xs font-bold text-white uppercase">{e.kind}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-display text-2xl font-extrabold [font-stretch:110%]">{e.title}</h3>
        {e.where && <p className="text-mute">{e.where}</p>}
        {e.when && <p className="text-mute">{formatWhen(e.when)}</p>}
        {e.description && <p className="text-sm text-mute">{e.description}</p>}
        {children && <div className="mt-auto flex items-center justify-between gap-4 pt-3">{children}</div>}
      </div>
    </article>
  );
}

export default function Events({ notify }) {
  const ticketing = FEATURES.ticketing;
  const events = useApi("action=events", hasApi ? null : [], toEvents);
  const [picked, setPicked] = useState(null);
  const [tickets, saveTickets] = useStored("ssmc-tix");

  const booked = (ticket) => {
    saveTickets([ticket, ...tickets].slice(0, 10));
    setPicked(null);
  };

  const footer = (e) => {
    if (!ticketing) return e.url ? <Button as="a" small href={e.url} target="_blank" rel="noopener">More info</Button> : null;
    const label = e.price ? "Buy tickets" : "Book a spot";
    return (
      <>
        <span className="font-display text-xl font-extrabold">{inr(e.price)}</span>
        {e.url
          ? <Button as="a" fill small href={e.url} target="_blank" rel="noopener">{label}</Button>
          : <Button fill small onClick={() => setPicked(e)}>{label}</Button>}
      </>
    );
  };

  return (
    <Section id="events">
      <H2>{ticketing ? "Book an event" : "Upcoming events"}</H2>

      {events === null && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] bg-line motion-safe:animate-pulse" />)}
        </div>
      )}

      {events?.length === 0 && (
        <p className="border-2 border-dashed border-line p-10 text-center text-xl text-mute">No events scheduled</p>
      )}

      {events?.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => <EventCard key={e.title + e.when} event={e}>{footer(e)}</EventCard>)}
        </div>
      )}

      {ticketing && picked && (
        <BookingPanel key={picked.title} event={picked} onClose={() => setPicked(null)} onBooked={booked} notify={notify} />
      )}

      {ticketing && tickets.length > 0 && (
        <div className="mt-8">
          <h3 className="font-display text-2xl font-extrabold">Your tickets</h3>
          {tickets.map((t) => (
            <div key={t.code} className="mt-3 border-2 border-dashed border-accent bg-card p-4">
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
