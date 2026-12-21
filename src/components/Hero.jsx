import { useEffect, useRef } from "react";
import { FEATURES, HERO_VIDEO, INSTAGRAM } from "../config";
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
    <>
      <video
        ref={ref}
        src={src}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      {/* Directional dark scrim so the white headline pops while keeping the video visible and fading cleanly into the page. */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--bg)_72%,transparent),color-mix(in_srgb,var(--bg)_65%,transparent)_55%,var(--bg))]"
        aria-hidden="true"
      />
    </>
  );
}

export default function Hero() {
  const src = HERO_VIDEO && canPlay() ? `${import.meta.env.BASE_URL}${HERO_VIDEO}` : "";
  return (
    <div className="relative isolate overflow-hidden">
      {src && <HeroVideo src={src} />}
      <div className="mx-auto max-w-6xl px-5 pt-8 md:pt-24">
        <h1 className="display text-[clamp(2.3rem,10.6vw,9.2rem)] uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
          Southside
          <small className="mt-2 block text-[.28em] font-semibold tracking-normal text-fg/80 [font-stretch:100%]">
            Motor Club · Chennai
          </small>
        </h1>
        <p className="my-8 max-w-xl text-xl text-fg/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          We bring you the Chennai car culture: early-morning drives, relaxed cruises and car meets with people who love their cars as much as you do.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button as="a" fill href="#events">
            {FEATURES.ticketing ? "Book an event" : "See events"}
          </Button>
          <Button as="a" href={INSTAGRAM} target="_blank" rel="noopener">
            Follow on Instagram
          </Button>
        </div>
        <div className="road mt-12 md:mt-20" aria-hidden="true" />
      </div>
    </div>
  );
}
