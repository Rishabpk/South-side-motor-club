import { instaUrl } from "../lib/gallery";

// "Photos by @one @two", each opening that Instagram profile. Shows nothing without credits.
export default function Credits({ names, label = "Photos by", className = "" }) {
  if (!names?.length) return null;
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${className}`}>
      <span className="opacity-60">{label}</span>
      {names.map((n) => (
        <a key={n} href={instaUrl(n)} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4 hover:text-brand">
          @{n}
        </a>
      ))}
    </p>
  );
}
