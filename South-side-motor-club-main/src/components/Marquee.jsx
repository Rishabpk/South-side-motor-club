const WORDS = ["Drives", "Cruises", "Meets", "Chennai", "Car culture"];

// A red strip of words that keeps sliding past. Purely decorative.
export default function Marquee() {
  const half = [...WORDS, ...WORDS].map((w, i) => (
    <span key={i} className="flex items-center gap-8 pr-8">
      {w}
      <span className="text-black/35">✦</span>
    </span>
  ));
  return (
    <div aria-hidden="true" className="overflow-hidden bg-brand py-3 text-white">
      <div className="marquee-track display text-xl uppercase md:text-2xl">
        <div className="flex shrink-0">{half}</div>
        <div className="flex shrink-0">{half}</div>
      </div>
    </div>
  );
}
