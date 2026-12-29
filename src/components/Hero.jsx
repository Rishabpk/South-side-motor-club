import { useEffect, useRef, useState } from "react";
import { FEATURES, HERO_VIDEO, INSTAGRAM } from "../config";
import { get, hasApi } from "../lib/api";
import { safeUrl } from "../lib/format";
import { Button } from "./ui";

const canPlay = () => !navigator.connection?.saveData;

function HeroVideo({ src }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // browsers only autoplay muted video
    v.play().catch(() => {});
  }, []);
  return (
    <video
      ref={ref} src={src} className="absolute inset-0 -z-20 h-full w-full object-cover"
      autoPlay loop muted playsInline preload="auto" aria-hidden="true"
    />
  );
}

const BUILT_IN = HERO_VIDEO ? `${import.meta.env.BASE_URL}${HERO_VIDEO}` : "";
const SAVED = "ssmc-hero";

// The video chosen in Admin, else the built-in one. The last answer is remembered so repeat visits start at once;
// a first visit shows the plain background until the sheet answers, so the old video never flashes up.
function useHeroVideo() {
  const [src, setSrc] = useState(() => {
    if (!hasApi) return BUILT_IN;
    try { return localStorage.getItem(SAVED) ?? ""; } catch { return ""; }
  });
  useEffect(() => {
    if (!hasApi) return;
    let live = true;
    get("action=hero")
      .then((r) => {
        const next = safeUrl(r?.url) || BUILT_IN;
        try { localStorage.setItem(SAVED, next); } catch { /* storage unavailable */ }
        if (live) setSrc(next);
      })
      .catch(() => { if (live) setSrc((prev) => prev || BUILT_IN); });
    return () => { live = false; };
  }, []);
  return src;
}

// Full-screen opening. It slides up under the sticky menu so the video fills the top of the page.
export default function Hero() {
  const video = useHeroVideo();
  const src = canPlay() ? video : "";
  return (
    <div className="relative isolate -mt-[72px] flex min-h-[92svh] flex-col justify-end overflow-hidden pt-[72px]">
      {src ? (
        <HeroVideo key={src} src={src} />
      ) : (
        <div
          className="absolute inset-0 -z-20 bg-[radial-gradient(70%_60%_at_75%_15%,rgba(229,50,45,.32),transparent_65%),radial-gradient(60%_50%_at_5%_95%,rgba(242,194,27,.14),transparent_65%)]"
          aria-hidden="true"
        />
      )}
      {/* Dark scrim: keeps the headline readable and melts the video into the page below. */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(11,11,13,.62),rgba(11,11,13,.3)_38%,rgba(11,11,13,.78)_82%,var(--bg))]"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-14 md:pb-24">
        <p className="eyebrow mb-6">Chennai · Car culture</p>
        <h1 className="display text-[clamp(2.3rem,10.6vw,8.4rem)] uppercase drop-shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
          Southside
          <span className="outline-text mt-1 block text-[.5em] tracking-[0.04em]">Motor Club</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg text-fg/90 md:text-xl">
          We bring you the Chennai car culture: early-morning drives, relaxed cruises and car meets with people who love their cars as much as you do.
        </p>
        <div className="mt-9 grid grid-cols-2 gap-3 max-[359px]:grid-cols-1 sm:flex sm:flex-wrap">
          <Button as="a" fill href="#events">{FEATURES.ticketing ? "Book an event" : "See events"}</Button>
          <Button as="a" href="#/join">Join the club</Button>
          <span className="hidden sm:contents">
            <Button as="a" href={INSTAGRAM} target="_blank" rel="noopener">Instagram ↗</Button>
          </span>
        </div>
      </div>
    </div>
  );
}
