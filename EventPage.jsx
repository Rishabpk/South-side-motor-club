import { useEffect, useRef } from "react";
import { Button, PinIcon, Section } from "../components/ui";
import { FEATURES } from "../config";
import { useEvents } from "../hooks/useEvents";
import { formatWhen, inr } from "../lib/format";

const Back = () => (
  <a href="#events" className="inline-flex items-center gap-1.5 text-sm font-medium text-mute transition hover:text-brand">
    ← All events
  </a>
);

function MapButton({ link }) {
  return link ? (
    <Button as="a" small href={link} target="_blank" rel="noopener">
      Open in Google Maps ↗
    </Button>
  ) : null;
}

// Converts **bold** text (e.g. from WhatsApp copy-pastes) into real <strong> tags cleanly.
function RichDescription({ text }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-fg/90 sm:text-lg">
      {String(text)
        .split(/\n{2,}/)
        .map((block, i) => (
          <p key={i} className="whitespace-pre-line">
            {block.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={j} className="font-bold text-fg">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                part
              )
            )}
          </p>
        ))}
    </div>
  );
}

export default function EventPage({ param }) {
  const events = useEvents();
  const e = events?.find((x) => x.id === param);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!e) return;
    const before = document.title;
    document.title = `${e.title} – Southside Motor Club`;
    return () => {
      document.title = before;
    };
  }, [e]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !e?.video) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [e?.video]);

  if (events === null) {
    return (
      <Section>
        <div className="mx-auto max-w-5xl">
          <div aria-busy="true" className="aspect-video w-full rounded-sm bg-line motion-safe:animate-pulse" />
        </div>
      </Section>
    );
  }

  if (!e) {
    return (
      <Section>
        <div className="mx-auto max-w-5xl">
          <Back />
          <p className="mt-8 text-xl">We couldn’t find that event. It may have been removed.</p>
        </div>
      </Section>
    );
  }

  const drive = e.kind === "Drive";
  const routeTitle = [e.start.name, e.end.name].filter(Boolean).join(" → ");
  const routeLink = e.start.link || e.end.link;
  const steps = [
    ["Meeting point", e.place.name, e.place.link],
    ["Route · Start to Finish", routeTitle, routeLink],
  ].filter(([, name, link]) => name || link);

  const hasSidebar = drive ? steps.length > 0 : Boolean(e.place.name || e.place.link);

  return (
    <Section>
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <Back />
        </div>

        {(e.video || e.image) && (
          <div className={`overflow-hidden rounded-sm border border-line bg-line ${e.video ? "aspect-video" : "mx-auto w-fit max-w-full"}`}>
            {e.video ? (
              <video
                ref={videoRef}
                src={e.video}
                poster={e.image || undefined}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="pointer-events-none h-full w-full object-cover"
              />
            ) : (
              <img src={e.image} alt={e.title} className="block h-auto max-h-[80vh] w-auto max-w-full" />
            )}
          </div>
        )}

        {/* Header & Key Details */}
        <header className="mt-8 border-b border-line pb-8">
          <span className="inline-block rounded-sm bg-brand px-2.5 py-1 text-xs font-bold tracking-wider text-white uppercase">
            {e.kind}
          </span>
          <h1 className="font-display mt-3 text-[clamp(2rem,5vw,3.75rem)] leading-[1.05] font-extrabold uppercase [font-stretch:115%]">
            {e.title}
          </h1>

          <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
            <div>
              <dt className="text-xs font-semibold tracking-wider text-mute uppercase">Date & Time</dt>
              <dd className="mt-1 text-lg font-semibold sm:text-xl">{formatWhen(e.when) || "To be announced"}</dd>
            </div>
            {!drive && e.area && (
              <div>
                <dt className="text-xs font-semibold tracking-wider text-mute uppercase">Area</dt>
                <dd className="mt-1 text-lg font-semibold sm:text-xl">{e.area}</dd>
              </div>
            )}
            {FEATURES.ticketing && (
              <div>
                <dt className="text-xs font-semibold tracking-wider text-mute uppercase">Entry</dt>
                <dd className="mt-1 text-lg font-semibold sm:text-xl">{inr(e.price)}</dd>
              </div>
            )}
          </dl>
        </header>

        {/* Main 2-Column Content */}
        <div className={`mt-10 grid gap-10 ${hasSidebar ? "lg:grid-cols-[1fr_360px] lg:items-start" : ""}`}>
          {e.description && (
            <section>
              <h2 className="font-display mb-4 text-2xl font-extrabold uppercase [font-stretch:110%]">
                About this {drive ? "drive" : "meet"}
              </h2>
              <RichDescription text={e.description} />
            </section>
          )}

          {!drive && hasSidebar && (
            <aside className="rounded-sm border border-line bg-card p-6 lg:sticky lg:top-24">
              <h2 className="font-display mb-4 text-xl font-extrabold uppercase [font-stretch:110%]">
                Location
              </h2>
              {e.place.name && (
                <p className="mb-4 flex items-start gap-2 text-base font-medium">
                  <PinIcon />
                  <span>
                    {e.place.name}
                    {e.area && `, ${e.area}`}
                  </span>
                </p>
              )}
              <MapButton link={e.place.link} />
            </aside>
          )}

          {drive && hasSidebar && (
            <aside className="rounded-sm border border-line bg-card p-6 lg:sticky lg:top-24">
              <h2 className="font-display mb-6 text-xl font-extrabold uppercase [font-stretch:110%]">
                Route & Checkpoints
              </h2>
              <ol className="ml-2 border-l-2 border-line">
                {steps.map(([label, name, link]) => (
                  <li key={label} className="relative mb-8 ml-6 last:mb-0">
                    <span
                      className="absolute top-1 -left-[2.1rem] h-3.5 w-3.5 rounded-full border-2 border-brand bg-card"
                      aria-hidden="true"
                    />
                    <p className="text-xs font-semibold tracking-wider text-mute uppercase">{label}</p>
                    <p className="font-display mt-1 mb-3 text-lg leading-snug font-bold">
                      {name || label}
                    </p>
                    <MapButton link={link} />
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </div>
      </div>
    </Section>
  );
}
