import { instaUrl } from "../lib/gallery";

// Photographers' @names in the bottom-right corner of a photo, each opening Instagram. The parent needs "relative".
export default function Credits({ names, large }) {
  if (!names?.length) return null;
  return (
    <div className="pointer-events-none absolute right-2 bottom-2 flex max-w-[calc(100%-1rem)] flex-wrap justify-end gap-1">
      {names.map((n) => (
        <a
          key={n} href={instaUrl(n)} target="_blank" rel="noopener noreferrer" aria-label={`Photo by @${n} on Instagram`}
          className={`pointer-events-auto max-w-full truncate rounded-full bg-black/65 font-bold text-white backdrop-blur transition hover:bg-brand ${large ? "px-3 py-1.5 text-sm" : "px-2 py-1 text-xs"}`}
        >
          @{n}
        </a>
      ))}
    </div>
  );
}
