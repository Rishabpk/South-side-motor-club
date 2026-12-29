import { INSTAGRAM } from "../config";

const LINKS = [["#events", "Events"], ["#/drives", "Photos"], ["#/garage", "Garage"], ["#/rules", "Rules & FAQ"], ["#/join", "Join Us"]];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-[radial-gradient(50%_80%_at_0%_100%,rgba(229,50,45,.1),transparent_70%)]">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-10 md:grid-cols-[1.5fr_1fr_1fr] md:gap-10 md:py-14">
        <div className="col-span-2 md:col-span-1">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Southside Motor Club" width="1016" height="182" className="h-12 w-auto" />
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
          <a href={INSTAGRAM} target="_blank" rel="noopener" className="inline-flex items-center gap-2 break-all transition hover:text-brand">
            Instagram ↗
          </a>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-sm text-mute">
        © {new Date().getFullYear()} Southside Motor Club, Chennai.
      </div>
    </footer>
  );
}
