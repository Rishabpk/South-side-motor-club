import PageHeader from "../components/PageHeader";
import { Button, Reveal, Section } from "../components/ui";
import { FAQ, INSTAGRAM, RULES, RULES_NOTE } from "../config";

const Heading = ({ children }) => (
  <h2 className="font-display mb-5 text-2xl font-extrabold uppercase [font-stretch:115%] md:mb-8 md:text-3xl">{children}</h2>
);

export default function RulesPage() {
  return (
    <Section className="!pt-10">
      <PageHeader title="Rules & FAQ">How we drive, how we meet and the questions people ask before joining.</PageHeader>

      <Heading>Club rules</Heading>
      <ol className="grid gap-3 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {RULES.map((r, i) => (
          <Reveal as="li" key={r.title} delay={(i % 3) * 90} className="flex gap-4 rounded-2xl border border-line bg-card p-5 sm:block md:p-7">
            <span className="display shrink-0 text-2xl text-brand md:text-4xl">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="font-display text-lg leading-tight font-extrabold sm:mt-4 md:text-xl">{r.title}</h3>
              <p className="mt-2 text-base text-mute">{r.text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
      <p className="mt-4 rounded-2xl border border-brand/50 bg-brand/10 p-5 font-bold md:mt-5 md:text-center">{RULES_NOTE}</p>

      <div className="mt-14 grid gap-6 md:mt-24 lg:grid-cols-[1fr_2fr] lg:gap-12">
        <div>
          <Heading>Questions</Heading>
          <p className="hidden text-mute lg:block">Tap a question to see the answer.</p>
        </div>
        <div className="border-t border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold transition hover:text-brand md:py-5 md:text-lg [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-xl leading-none text-brand transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5 text-base text-mute">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="mt-14 flex flex-col items-center gap-4 rounded-3xl border border-line bg-card px-6 py-10 text-center md:mt-20">
        <p className="display text-2xl uppercase md:text-3xl">Ready to roll?</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button as="a" fill href="#/join">Join the club</Button>
          <Button as="a" href={INSTAGRAM} target="_blank" rel="noopener">Ask on Instagram ↗</Button>
        </div>
      </div>
    </Section>
  );
}
