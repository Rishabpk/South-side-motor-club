export default function PageHeader({ title, children }) {
  return (
    <div className="mb-10">
      <a href="#/" className="text-mute hover:text-brand">← Back home</a>
      <h1 className="font-display mt-4 text-[clamp(2.2rem,7vw,4.5rem)] leading-none font-extrabold uppercase [font-stretch:120%]">
        {title}
      </h1>
      {children && <p className="mt-3 max-w-xl text-mute">{children}</p>}
    </div>
  );
}
