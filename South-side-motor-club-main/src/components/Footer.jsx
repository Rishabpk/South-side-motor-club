import { INSTAGRAM } from "../config";

const LINKS = [["#events", "Events"], ["#/garage", "Garage"], ["#/join", "Join Us"]];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-[radial-gradient(50%_80%_at_0%_100%,rgba(229,50,45,.1),transparent_70%)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="display text-2xl">SOUTHSIDE</p>
          <p className="mt-1 text-[10px] font-bold tracking-[0.35em] text-brand">MOTOR CLUB</p>
          <p className="mt-5 max-w-xs text-mute">Drives, cruises and car meets. Bringing you the Chennai car culture.</p>
        </div>
        <nav aria-label="Footer">
          <p className="mb-4 text-xs font-bold tracking-[0.2em] text-mute uppercase">Explore</p>
          <ul className="grid gap-2">
            {LINKS.map(([href, text]) => (
              <li key={href}><a href={href} className="transition hover:text-brand">{text}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="mb-4 text-xs font-bold tracking-[0.2em] text-mute uppercase">Follow</p>
          <a href={INSTAGRAM} target="_blank" rel="noopener" className="inline-flex items-center gap-2 transition hover:text-brand">
            @southsidemotorclub ↗
          </a>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-sm text-mute">
        © {new Date().getFullYear()} Southside Motor Club, Chennai.
      </div>
    </footer>
  );
}
