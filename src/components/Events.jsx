import { useEffect, useRef, useState } from "react";
import { FEATURES } from "../config";
import { useEvents } from "../hooks/useEvents";
import { useStored } from "../hooks/useStored";
import { formatWhen, inr } from "../lib/format";
import BookingPanel from "./BookingPanel";
import { Button, H2, PinIcon, Section } from "./ui";

// Photo first. When the card is hovered (desktop) or held down (mobile), the video fades in and plays smoothly.
function Media({ event: e, hot }) {
  const video = useRef(null);
  const [broken, setBroken] = useState(false);
  const clip = e.video && !broken;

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
    <div className="relative aspect-video overflow-hidden bg-line">
      {e.image && (
        <img
          src={e.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
          onError={(ev) => {
            ev.currentTarget.style.display = "none";
          }}
        />
      )}
      {!e.image && !clip && (
        <div className="display grid h-full place-items-center text-3xl text-mute">
          SOUTHSIDE
        </div>
      )}
      {clip && (
        <video
          ref={video}
          src={e.video}
          poster={e.image || undefined}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onError={() => setBroken(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            hot || !e.image ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      <span className="absolute top-3 left-3 rounded-sm bg-brand px-2 py-1 text-xs font-bold text-white uppercase">
        {e.kind}
      </span>
    </div>
  );
}

function EventCard({ event: e, ticketing, onBook }) {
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
      onPointerEnter={(ev) => {
        if (!touch(ev)) setHot(true);
      }}
      onPointerLeave={(ev) => {
        if (!touch(ev)) setHot(false);
      }}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onFocus={(ev) => {
        if (ev.target.matches(":focus-visible")) setHot(true);
      }}
      onBlur={() => setHot(false)}
      onClickCapture={(ev) => {
        if (heldAt.current && Date.now() - heldAt.current > 300) {
          ev.preventDefault();
          ev.stopPropagation();
        }
      }}
      onContextMenu={(ev) => {
        if (touch(ev) || heldAt.current) ev.preventDefault();
      }}
      className="relative flex flex-col overflow-hidden border border-line bg-card transition duration-300 [-webkit-touch-callout:none] select-none motion-safe:data-[hot=true]:z-10 motion-safe:data-[hot=true]:scale-[1.04] motion-safe:data-[hot=true]:shadow-2xl"
    >
      <Media event={e} hot={hot} />
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <h3 className="font-display text-2xl font-extrabold [font-stretch:110%]">
          <a href={`#/event/${e.id}`} draggable={false} className="after:absolute after:inset-0">
            {e.title}
          </a>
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
        <div className="relative z-10 mt-auto flex items-center justify-between gap-4 pt-3">
          <Button as="a" small href={`#/event/${e.id}`}>
            More info
          </Button>
          {ticketing && (
            <span className="flex items-center gap-3">
              <span className="font-display text-xl font-extrabold">{inr(e.price)}</span>
              <Button fill small onClick={() => onBook(e)}>
                {label}
              </Button>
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
    <Section id="events">
      <H2>{ticketing ? "Book an event" : "Upcoming events"}</H2>

      {events === null && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[4/3] bg-line motion-safe:animate-pulse" />
          ))}
        </div>
      )}

      {events?.length === 0 && (
        <p className="border-2 border-dashed border-line p-10 text-center text-xl text-mute">
          No events scheduled
        </p>
      )}

      {events?.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <EventCard
              key={e.id || e.title + e.when}
              event={e}
              ticketing={ticketing}
              onBook={setPicked}
            />
          ))}
        </div>
      )}

      {ticketing && picked && (
        <BookingPanel
          key={picked.title}
          event={picked}
          onClose={() => setPicked(null)}
          onBooked={booked}
          notify={notify}
        />
      )}

      {ticketing && tickets.length > 0 && (
        <div className="mt-8">
          <h3 className="font-display text-2xl font-extrabold">Your tickets</h3>
          {tickets.map((t) => (
            <div key={t.code} className="mt-3 border-2 border-dashed border-accent bg-card p-4">
              <div className="font-display text-3xl font-extrabold tracking-widest">{t.code}</div>
              <div>
                {t.event} · {t.qty} ticket{t.qty > 1 ? "s" : ""} · {inr(t.total)}
              </div>
              <small className="text-mute">
                Show this code at the entry. Staff confirm payment at check-in.
              </small>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
