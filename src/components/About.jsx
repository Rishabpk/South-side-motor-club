import { ABOUT } from "../config";
import { H2, Reveal, Section } from "./ui";

const Road = () => (
  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3" />
  </svg>
);
const Flag = () => (
  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 21V4m0 0h11l-2 4 2 4H5" />
  </svg>
);
const ICONS = [Road, Flag];
const GALLERIES = ["#/drives", "#/meets"]; // same order as ABOUT

export default function About() {
  return (
    <Section>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <Reveal>
          <H2 eyebrow="Who we are">What we do</H2>
          <p className="max-w-md text-lg text-mute">
            Southside is a Chennai community for people who love cars. We turn up, roll out together and keep the city’s car culture alive.
          </p>
        </Reveal>
        <div className="grid gap-5">
          {ABOUT.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal
                as="a" href={GALLERIES[i]} key={item.title} delay={i * 120}
                className="group block rounded-2xl border border-line bg-card p-7 transition duration-300 hover:-translate-y-1 hover:border-brand/60 md:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="grid h-14 w-14 place-items-center rounded-xl bg-brand/15 text-brand transition group-hover:bg-brand group-hover:text-white">
                    <Icon />
                  </span>
                  <span className="display outline-text text-5xl opacity-40 [-webkit-text-stroke-width:1.5px]">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="font-display mt-6 text-2xl font-extrabold [font-stretch:110%]">{item.title}</h3>
                <p className="mt-3 text-mute">{item.text}</p>
                <p className="mt-5 text-sm font-bold text-brand">View photos <span className="inline-block transition group-hover:translate-x-1">→</span></p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
