import { useState } from "react";
import { instaUrl, sized } from "../lib/gallery";

// Instagram doesn't offer profile pictures to websites, so they come through the free unavatar.io service.
// A picture saved in admin is used first.
function Avatar({ name, saved, size }) {
  const [failed, setFailed] = useState(false);
  const src = saved ? sized(saved, 200) : `https://unavatar.io/instagram/${name}?fallback=false`;
  return (
    <a
      href={instaUrl(name)} target="_blank" rel="noopener noreferrer" aria-label={`Photo by @${name} on Instagram`} title={`@${name}`}
      className={`pointer-events-auto grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-brand font-bold text-white uppercase shadow-lg transition hover:scale-110 ${size}`}
    >
      {failed
        ? name.replace(/[._]/g, "").charAt(0) || "@"
        : <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />}
    </a>
  );
}

// Photographers' profile pictures in the bottom-right corner of a photo. The parent needs "relative".
export default function Credits({ names, avatars, large }) {
  if (!names?.length) return null;
  return (
    <div className="pointer-events-none absolute right-2 bottom-2 flex max-w-[calc(100%-1rem)] flex-wrap justify-end gap-1">
      {names.map((n) => <Avatar key={n} name={n} saved={avatars?.[n]} size={large ? "h-12 w-12 text-lg" : "h-8 w-8 text-sm"} />)}
    </div>
  );
}
