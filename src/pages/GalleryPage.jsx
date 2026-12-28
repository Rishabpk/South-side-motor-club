import { useState } from "react";
import Lightbox from "../components/Lightbox";
import PageHeader from "../components/PageHeader";
import { Button, Reveal, Section } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { KINDS, photoCount, prettyDate, sized, toAlbums } from "../lib/gallery";

function AlbumCard({ album, kind, featured, delay }) {
  return (
    <Reveal as="div" delay={delay} className={featured ? "md:col-span-2" : ""}>
      <a
        href={`#/${kind}/${album.id}`}
        className={`group relative block overflow-hidden rounded-3xl border border-line bg-card transition duration-300 hover:border-brand/70 ${featured ? "aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]" : "aspect-[4/5] sm:aspect-[4/3]"}`}
      >
        <img
          src={sized(album.photos[0], featured ? 1600 : 900)} alt="" loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
        {featured && <span className="absolute top-4 left-4 rounded-full bg-brand px-3 py-1 text-xs font-bold tracking-widest text-white uppercase">Latest</span>}
        <span className="absolute inset-x-0 bottom-0 block p-5 text-white md:p-7">
          <span className="text-xs font-bold tracking-[0.2em] text-accent uppercase">{prettyDate(album.date)}</span>
          <span className={`font-display mt-2 block leading-none font-extrabold uppercase [font-stretch:115%] ${featured ? "text-3xl md:text-5xl" : "text-2xl"}`}>
            {album.name}
          </span>
          <span className="mt-3 flex items-center justify-between gap-3 text-sm text-white/80">
            {photoCount(album.photos.length)}
            <span className="font-bold transition group-hover:translate-x-1">View →</span>
          </span>
        </span>
      </a>
    </Reveal>
  );
}

function Album({ album, kind }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <a href={`#/${kind}`} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm text-mute transition hover:border-brand hover:text-fg">
        ← All {KINDS[kind].short.toLowerCase()}
      </a>
      <div className="mt-8 mb-10">
        <p className="eyebrow mb-4">{prettyDate(album.date)}</p>
        <h1 className="font-display text-[clamp(2.2rem,6.5vw,4.6rem)] leading-[.95] font-extrabold break-words uppercase [font-stretch:118%]">{album.name}</h1>
        <p className="mt-4 text-mute">{photoCount(album.photos.length)} · tap any photo to view it full screen</p>
      </div>
      <div className="columns-2 gap-3 md:columns-3 md:gap-4">
        {album.photos.map((photo, i) => (
          <Reveal key={photo} delay={(i % 3) * 90} className="mb-3 break-inside-avoid md:mb-4">
            <button
              type="button" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1}`}
              className="group block w-full cursor-zoom-in overflow-hidden rounded-xl bg-card"
            >
              <img src={sized(photo, 700)} alt="" className="min-h-32 w-full transition duration-500 group-hover:scale-105 group-hover:brightness-110" />
            </button>
          </Reveal>
        ))}
      </div>
      {open !== null && <Lightbox photos={album.photos} index={open} title={album.name} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

// #/drives and #/meets list the event albums; #/drives/<id> shows one event's photos.
export default function GalleryPage({ name: kind, param }) {
  const albums = useApi("action=gallery", null, toAlbums);
  const list = albums?.filter((a) => a.type === KINDS[kind].type);
  const album = param && list?.find((a) => a.id === param);

  if (album) return <Section className="!pt-10"><Album key={album.id} album={album} kind={kind} /></Section>;

  return (
    <Section className="!pt-10">
      <PageHeader title={KINDS[kind].title}>{KINDS[kind].blurb}</PageHeader>
      <nav className="mb-8 flex gap-2" aria-label="Gallery">
        {Object.entries(KINDS).map(([key, k]) => (
          <a
            key={key} href={`#/${key}`} aria-current={key === kind ? "page" : undefined}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${key === kind ? "bg-fg text-bg" : "border border-line text-fg/80 hover:border-fg/50"}`}
          >
            {k.short}
          </a>
        ))}
      </nav>

      {!list && (
        <div className="grid gap-5 md:grid-cols-2" aria-busy="true">
          {[0, 1].map((i) => <div key={i} className="aspect-[4/3] rounded-3xl bg-card motion-safe:animate-pulse" />)}
        </div>
      )}
      {list?.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line px-6 py-16 text-center">
          <p className="display text-2xl uppercase">Photos coming soon</p>
          <p className="mt-3 mb-7 text-mute">The next one is just around the corner.</p>
          <Button as="a" fill href="#events">See events</Button>
        </div>
      )}
      {list?.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {list.map((a, i) => <AlbumCard key={a.id} album={a} kind={kind} featured={i === 0} delay={(i % 2) * 100} />)}
        </div>
      )}
    </Section>
  );
}
