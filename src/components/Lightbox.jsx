import { useEffect, useRef } from "react";
import { sized } from "../lib/gallery";
import Credits from "./Credits";

const round = "grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/50 text-2xl text-white backdrop-blur transition hover:border-brand hover:bg-brand";

// Full-screen photo viewer: arrows, keyboard and swipe. <dialog> handles Esc and keeps focus inside.
export default function Lightbox({ photos, index, title, credits, avatars, onChange, onClose }) {
  const ref = useRef(null);
  const startX = useRef(null);
  const step = (by) => onChange((index + by + photos.length) % photos.length);

  useEffect(() => {
    ref.current.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <dialog
      ref={ref} onClose={onClose} aria-label={title}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white"
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - startX.current;
        if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 p-4">
          <p className="text-sm font-bold">{title} <span className="ml-2 text-white/60">{index + 1} / {photos.length}</span></p>
          <button type="button" className={round} onClick={() => ref.current.close()} aria-label="Close">×</button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center px-3">
          <div className="relative w-fit max-w-full">
            <img src={sized(photos[index], 2000)} alt={`${title}, photo ${index + 1}`} className="max-h-[calc(100dvh-11rem)] max-w-full object-contain" />
            <Credits names={credits?.[index]} avatars={avatars} large />
          </div>
        </div>
        <div className="flex justify-center gap-4 p-4">
          {photos.length > 1 && (
            <>
              <button type="button" className={round} onClick={() => step(-1)} aria-label="Previous photo">‹</button>
              <button type="button" className={round} onClick={() => step(1)} aria-label="Next photo">›</button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
