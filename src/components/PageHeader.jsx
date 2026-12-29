export default function PageHeader({ title, children }) {
  return (
    <div className="mb-8 md:mb-12">
      <a href="#/" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm text-mute transition hover:border-brand hover:text-fg">
        ← Back home
      </a>
      <h1 className="font-display mt-6 text-[clamp(2.4rem,7vw,5rem)] leading-[.95] font-extrabold uppercase [font-stretch:120%]">
        {title}
      </h1>
      {children && <p className="mt-4 max-w-xl text-base text-mute md:text-lg">{children}</p>}
    </div>
  );
}
