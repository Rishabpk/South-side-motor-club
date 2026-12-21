const LINKS = [["#events", "Events"], ["#/garage", "Garage"], ["#/join", "Join Us"]];

export default function Nav() {
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 font-medium">
      <a href="#/" className="display text-lg">SOUTHSIDE</a>
      <nav className="flex w-full gap-6 sm:w-auto" aria-label="Main">
        {LINKS.map(([href, text]) => (
          <a key={href} href={href} className="hover:text-brand">{text}</a>
        ))}
      </nav>
    </header>
  );
}
