import { INSTAGRAM } from "../config";

export default function Footer() {
  return (
    <footer className="border-t border-line py-8 text-mute">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5">
        <span>Southside Motor Club, Chennai.</span>
        <a href={INSTAGRAM} target="_blank" rel="noopener" className="underline">Instagram</a>
      </div>
    </footer>
  );
}
