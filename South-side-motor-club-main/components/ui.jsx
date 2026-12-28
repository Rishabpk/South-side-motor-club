// Small shared building blocks. Everything else composes these.
const inputClass = "w-full rounded-sm border border-line bg-card px-3 py-2.5";
const buttonClass = "inline-block cursor-pointer rounded-sm border-2 text-center font-bold disabled:cursor-wait disabled:opacity-50";

export function Section({ id, className = "", children }) {
  return (
    <section id={id} className={`py-16 md:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl px-5">{children}</div>
    </section>
  );
}

export const H2 = ({ children }) => (
  <h2 className="font-display mb-8 text-[clamp(1.9rem,5vw,3.4rem)] leading-none font-extrabold tracking-tight [font-stretch:112%]">
    {children}
  </h2>
);

export function Button({ as: Tag = "button", fill, small, className = "", ...props }) {
  const tone = fill ? "border-brand bg-brand text-white" : "border-fg";
  const size = small ? "px-4 py-2 text-sm" : "px-5 py-3";
  return <Tag className={`${buttonClass} ${tone} ${size} ${className}`} {...props} />;
}

export function Field({ label, rows, ...props }) {
  return (
    <label className="grid gap-1 font-medium">
      {label}
      {rows ? <textarea rows={rows} className={inputClass} {...props} /> : <input className={inputClass} {...props} />}
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="grid gap-1 font-medium">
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
