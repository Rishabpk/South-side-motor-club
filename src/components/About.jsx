import { useEffect, useState } from "react";
import { ABOUT } from "../config";
import { useApi } from "../hooks/useApi";
import { KINDS, photoCount, sized, toAlbums } from "../lib/gallery";
import { H2, Reveal, Section } from "./ui";

const Road = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3" />
  </svg>
);
const Flag = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 21V4m0 0h11l-2 4 2 4H5" />
  </svg>
);
const Camera = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);
const ICONS = [Road, Flag];
const PAGES = ["drives", "meets"]; // same order as ABOUT

// The cover is the newest wide photo, so the card stays a comfortable height. It is still shown in full.
function useCover(photos) {
  const [cover, setCover] = useState(null);
  const key = photos.slice(0, 6).join();
  useEffect(() => {
    let live = true;
    const first = photos.slice(0, 6);
    const isWide = (src) =>
      new Promise((done) => {
        const img = new Image();
        img.onload = () => done(img.naturalWidth >= img.naturalHeight);
        img.onerror = () => done(false);
        img.src = sized(src, 900);
      });
    Promise.all(first.map(isWide)).then((wide) => {
      if (live) setCover(first[wide.indexOf(true)] ?? first[0] ?? null);
    });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return cover;
}

function PhotoCard({ item, page, Icon, albums, delay }) {
  const photos = albums?.flatMap((a) => a.photos) ?? [];
  const cover = useCover(photos);
  const rest = photos.filter((p) => p !== cover);
  const thumbs = rest.length > 1 ? rest.slice(0, 4) : [];
  const more = rest.length - thumbs.length;

  return (
    <Reveal
      as="a" href={`#/${page}`} delay={delay}
      className="group block overflow-hidden rounded-3xl border border-line bg-card transition duration-300 hover:-translate-y-1 hover:border-brand/70"
    >
      {cover ? (
        <span className="relative block overflow-hidden">
          <img src={sized(cover, 900)} alt="" className="block h-auto w-full transition duration-700 group-hover:scale-105" />
          <span className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
            <Camera /> {photoCount(photos.length)}
          </span>
        </span>
      ) : (
        <span className="grid aspect-video place-items-center bg-[radial-gradient(70%_80%_at_50%_0%,rgba(229,50,45,.18),transparent_70%)] px-6 text-center text-sm font-bold text-mute">
          {albums && photos.length === 0 ? "Photos coming soon" : "Loading photos…"}
        </span>
      )}

      {cover && thumbs.length > 0 && (
        <span className="mt-1 grid gap-1" style={{ gridTemplateColumns: `repeat(${thumbs.length}, minmax(0, 1fr))` }}>
          {thumbs.map((photo, i) => (
            <span key={photo} className="relative block h-16 md:h-20">
              <img src={sized(photo, 300)} alt="" loading="lazy" className="h-full w-full object-cover" />
              {more > 0 && i === thumbs.length - 1 && (
                <span className="absolute inset-0 grid place-items-center bg-black/65 text-lg font-bold text-white">+{more}</span>
              )}
            </span>
          ))}
        </span>
      )}

      <span className="block p-5 md:p-7">
        <span className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand"><Icon /></span>
          <span className="font-display text-xl font-extrabold [font-stretch:110%] md:text-2xl">{item.title}</span>
        </span>
        <span className="mt-3 block text-base text-mute">{item.text}</span>
        {albums?.[0] && <span className="mt-4 block truncate text-sm text-mute">Latest: <b className="text-fg">{albums[0].name}</b></span>}
        <span className="mt-5 flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white">
          {photos.length > 0 ? `View ${KINDS[page].type.toLowerCase()} photos` : `Open ${KINDS[page].short.toLowerCase()}`}
          <span className="transition group-hover:translate-x-1">→</span>
        </span>
      </span>
    </Reveal>
  );
}

export default function About() {
  const albums = useApi("action=gallery", null, toAlbums);
  return (
    <Section>
      <Reveal>
        <H2 eyebrow="Who we are">What we do</H2>
        <p className="max-w-xl text-base text-mute md:text-lg">
          Southside is a Chennai community for people who love cars. We turn up, roll out together and keep the city’s car culture alive. Tap a card to see the photos.
        </p>
      </Reveal>
      <div className="mt-8 grid items-start gap-6 md:mt-12 md:grid-cols-2">
        {ABOUT.map((item, i) => (
          <PhotoCard
            key={item.title} item={item} page={PAGES[i]} Icon={ICONS[i]} delay={i * 120}
            albums={albums?.filter((a) => a.type === KINDS[PAGES[i]].type)}
          />
        ))}
      </div>
    </Section>
  );
}
