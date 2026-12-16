const LINKS = [["#events", "Events"], ["#join", "Drives"], ["#/garage", "Garage"]];

export default function Nav() {
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 font-medium">
      <a href="#/" className="display text-lg">SOUTHSIDE</a>
      <nav className="order-3 flex w-full gap-6 md:order-none md:w-auto" aria-label="Main">
        {LINKS.map(([href, text]) => (
          <a key={href} href={href} className="hover:text-brand">{text}</a>
        ))}
      </nav>
      <a href="#/admin" className="rounded-sm border-2 border-fg px-4 py-1.5 text-sm font-bold hover:border-brand hover:text-brand">
        Admin
      </a>
    </header>
  );
}
