import { useState } from "react";
import { FALLBACK_EVENTS, FEATURES } from "../config";
import { useApi } from "../hooks/useApi";
import { useStored } from "../hooks/useStored";
import { formatWhen, inr, safeUrl } from "../lib/format";
import BookingPanel from "./BookingPanel";
import { Button, H2, Section } from "./ui";

const toEvents = (rows) =>
  rows.length
    ? rows.map((r) => ({
        title: String(r.title),
        kind: String(r.kind || ""),
        when: r.when,
        where: String(r.where || ""),
        price: Number(r.price) || 0,
        url: safeUrl(r.url),
      }))
    : null;

export default function Events({ notify }) {
  const ticketing = FEATURES.ticketing;
  const events = useApi("action=events", FALLBACK_EVENTS, toEvents);
  const [picked, setPicked] = useState(null);
  const [tickets, saveTickets] = useStored("ssmc-tix");

  const booked = (ticket) => {
    saveTickets([ticket, ...tickets].slice(0, 10));
    setPicked(null);
  };

  // Ticketing off: a plain "More info" link when the event has one. Ticketing on: the booking button.
  const action = (e) => {
    if (!ticketing) return e.url && <Button as="a" href={e.url} target="_blank" rel="noopener">More info</Button>;
    const label = e.price ? "Buy tickets" : "Book a spot";
    return e.url
      ? <Button as="a" fill href={e.url} target="_blank" rel="noopener">{label}</Button>
      : <Button fill onClick={() => setPicked(e)}>{label}</Button>;
  };

  return (
    <Section id="events">
      <H2>{ticketing ? "Book an event" : "Upcoming events"}</H2>
      <div className="border-t border-line">
        {events.map((e) => (
          <div key={e.title + e.when} className="flex flex-col items-start justify-between gap-4 border-b border-line py-5 md:flex-row md:items-center">
            <div>
              <strong className="font-display text-2xl font-extrabold [font-stretch:110%]">{e.title}</strong>
              <span className="mt-1 block text-mute">
                {[e.kind, formatWhen(e.when), e.where].filter(Boolean).join(" · ")}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              {ticketing && <span className="font-display text-xl font-extrabold">{inr(e.price)}</span>}
              {action(e)}
            </div>
          </div>
        ))}
      </div>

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
