import { useEffect, useRef } from "react";
import { Button, PinIcon, Section } from "../components/ui";
import { FEATURES } from "../config";
import { useEvents } from "../hooks/useEvents";
import { formatWhen, inr } from "../lib/format";

const Back = () => <a href="#events" className="text-mute hover:text-brand">← All events</a>;

function MapButton({ link }) {
  return link ? <Button as="a" small href={link} target="_blank" rel="noopener">Open in Google Maps</Button> : null;
}

export default function EventPage({ param }) {
  const events = useEvents();
  const e = events?.find((x) => x.id === param);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!e) return;
    const before = document.title;
    document.title = `${e.title} – Southside Motor Club`;
    return () => { document.title = before; };
  }, [e]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !e?.video) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [e?.video]);

  if (events === null) {
    return <Section><div aria-busy="true" className="aspect-video max-w-3xl bg-line motion-safe:animate-pulse" /></Section>;
  }
  if (!e) {
    return (
      <Section>
        <Back />
        <p className="mt-6 text-xl">We couldn’t find that event. It may have been removed.</p>
      </Section>
    );
  }

  const drive = e.kind === "Drive";
  const routeTitle = [e.start.name, e.end.name].filter(Boolean).join(" → ");
  const routeLink = e.start.link || e.end.link;
  const steps = [
    ["Meeting point", e.place.name, e.place.link],
    ["Route: Start to Finish", routeTitle, routeLink],
  ].filter(([, name, link]) => name || link);

  return (
    <Section>
      <div className="mx-auto max-w-4xl">
        <Back />
        {(e.video || e.image) && (
          <div className="mt-6 aspect-video overflow-hidden bg-line">
            {e.video
              ? <video ref={videoRef} src={e.video} poster={e.image || undefined} autoPlay muted loop playsInline preload="auto" className="pointer-events-none h-full w-full object-cover" />
              : <img src={e.image} alt={e.title} className="h-full w-full object-cover" />}
          </div>
        )}

        <span className="mt-8 block w-fit rounded-sm bg-brand px-2 py-1 text-xs font-bold text-white uppercase">{e.kind}</span>
        <h1 className="font-display mt-3 text-[clamp(2rem,6vw,4rem)] leading-none font-extrabold uppercase [font-stretch:115%]">{e.title}</h1>

        <dl className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
          <div><dt className="text-sm tracking-wide text-mute uppercase">Date and time</dt><dd className="text-xl font-medium">{formatWhen(e.when) || "To be announced"}</dd></div>
          {!drive && e.area && <div><dt className="text-sm tracking-wide text-mute uppercase">Area</dt><dd className="text-xl font-medium">{e.area}</dd></div>}
          {FEATURES.ticketing && <div><dt className="text-sm tracking-wide text-mute uppercase">Entry</dt><dd className="text-xl font-medium">{inr(e.price)}</dd></div>}
        </dl>

        {e.description && (
          <section className="mt-10">
            <h2 className="font-display mb-3 text-2xl font-extrabold [font-stretch:110%]">About this {drive ? "drive" : "meet"}</h2>
            <p className="max-w-2xl text-lg whitespace-pre-line">{e.description}</p>
          </section>
        )}

        {!drive && (e.place.name || e.place.link) && (
          <section className="mt-10">
            <h2 className="font-display mb-3 text-2xl font-extrabold [font-stretch:110%]">Location</h2>
            {e.place.name && <p className="mb-3 flex items-start gap-1.5 text-lg font-medium"><PinIcon />{e.place.name}{e.area && `, ${e.area}`}</p>}
            <MapButton link={e.place.link} />
          </section>
        )}

        {drive && steps.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display mb-6 text-2xl font-extrabold [font-stretch:110%]">The route</h2>
            <ol className="ml-2 border-l-2 border-line">
              {steps.map(([label, name, link]) => (
                <li key={label} className="relative mb-8 ml-7 last:mb-0">
                  <span className="absolute top-1.5 -left-[2.35rem] h-4 w-4 rounded-full border-2 border-brand bg-bg" aria-hidden="true" />
                  <p className="text-sm tracking-wide text-mute uppercase">{label}</p>
                  <p className="font-display mb-2 text-xl font-bold">{name || label}</p>
                  <MapButton link={link} />
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </Section>
  );
}
