import { useEffect, useState } from "react";
import { Button } from "./ui";

const LINKS = [["#events", "Events"], ["#/drives", "Photos"], ["#/garage", "Garage"], ["#/rules", "Rules & FAQ"]];

const Burger = ({ open }) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
  </svg>
);

// Sticky bar: see-through over the hero, frosted once you scroll. Collapses to a menu button on phones.
export default function Nav({ name }) {
  const here = (href) => (href === `#/${name}` || (name === "meets" && href === "#/drives") ? "page" : undefined);
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);
  const bar = solid || open ? "border-line bg-bg/80 backdrop-blur-xl" : "border-transparent";

  return (
    <header className={`sticky top-0 z-40 border-b transition-colors duration-300 ${bar}`}>
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
        <a href="#/" onClick={close} className="leading-none">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Southside Motor Club" width="1016" height="182" className="block h-9 w-auto" />
        </a>

        <nav className="hidden items-center gap-8 font-medium md:flex" aria-label="Main">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href} aria-current={here(href)} className="text-fg/80 transition hover:text-fg aria-[current=page]:text-brand">{text}</a>
          ))}
          <Button as="a" fill small href="#/join">Join Us</Button>
        </nav>

        <button
          type="button" className="grid h-11 w-11 place-items-center rounded-full border border-line md:hidden"
          aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}
        >
          <Burger open={open} />
        </button>
      </div>

      {open && (
        <nav className="grid gap-1 border-t border-line px-5 py-4 md:hidden" aria-label="Main">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href} onClick={close} aria-current={here(href)} className="display flex items-center justify-between border-b border-line py-4 text-2xl uppercase aria-[current=page]:text-brand">
              {text}<span aria-hidden="true" className="text-mute">→</span>
            </a>
          ))}
          <Button as="a" fill href="#/join" onClick={close} className="mt-3">Join Us</Button>
        </nav>
      )}
    </header>
  );
}
