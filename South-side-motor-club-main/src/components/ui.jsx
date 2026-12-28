import { useEffect, useRef, useState } from "react";

// Small shared building blocks. Everything else composes these.
const inputClass =
  "w-full rounded-lg border border-line bg-card px-3.5 py-3 text-fg placeholder:text-mute/60 transition focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";
const buttonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border text-center font-bold transition duration-200 active:scale-[.98] disabled:cursor-wait disabled:opacity-50";

export function Section({ id, className = "", children }) {
  return (
    <section id={id} className={`py-16 md:py-28 ${className}`}>
      <div className="mx-auto max-w-6xl px-5">{children}</div>
    </section>
  );
}

// Section title with an optional small red label above it.
export const H2 = ({ eyebrow, children }) => (
  <div className="mb-10 md:mb-14">
    {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
    <h2 className="font-display text-[clamp(2rem,5.2vw,3.8rem)] leading-[.95] font-extrabold tracking-tight uppercase [font-stretch:115%]">
      {children}
    </h2>
  </div>
);

export function Button({ as: Tag = "button", fill, small, className = "", ...props }) {
  const tone = fill
    ? "border-brand bg-brand text-white shadow-[0_10px_30px_-10px_var(--brand)] hover:border-[#ff5a54] hover:bg-[#ff5a54]"
    : "border-fg/25 text-fg hover:border-fg hover:bg-fg/10";
  const size = small ? "px-4 py-2 text-sm" : "px-6 py-3";
  return <Tag className={`${buttonClass} ${tone} ${size} ${className}`} {...props} />;
}

export function Field({ label, rows, ...props }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-fg/90">
      {label}
      {rows ? <textarea rows={rows} className={inputClass} {...props} /> : <input className={inputClass} {...props} />}
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-fg/90">
      {label}
      <select className={inputClass} {...props}>{children}</select>
    </label>
  );
}

export const PinIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-1 h-4 w-4 shrink-0 fill-current text-brand">
    <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" />
  </svg>
);

// Fades its content up once it scrolls into view. `delay` (ms) staggers neighbours.
export function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...props }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} style={{ "--d": `${delay}ms` }} className={`reveal ${shown ? "in" : ""} ${className}`} {...props}>
      {children}
    </Tag>
  );
}

// Small coloured status label (admin).
const TONES = {
  good: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  wait: "border-amber-500/30 bg-amber-500/15 text-amber-400",
  bad: "border-red-500/30 bg-red-500/15 text-red-400",
  mute: "border-line bg-fg/5 text-mute",
};
export const Pill = ({ tone = "mute", children }) => (
  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${TONES[tone]}`}>{children}</span>
);
