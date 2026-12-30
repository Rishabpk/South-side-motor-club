import { INSTAGRAM } from "../config";
import { Button, Reveal, Section } from "./ui";

// Closing call to action before the footer.
export default function JoinBand() {
  return (
    <Section className="pt-0">
      <Reveal className="relative isolate overflow-hidden rounded-3xl border border-line bg-card px-6 py-16 text-center md:px-16 md:py-24">
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_120%,rgba(229,50,45,.45),transparent_70%),radial-gradient(40%_50%_at_90%_0%,rgba(242,194,27,.12),transparent_70%)]"
          aria-hidden="true"
        />
        <p className="eyebrow justify-center">Join the crew</p>
        <h2 className="display mt-5 text-[clamp(2.2rem,7vw,5.2rem)] uppercase">
          Got a ride?
          <span className="outline-text block">Roll with us.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-lg text-lg text-fg/80">
          Add your car to the garage, hear about every drive first and meet people who care about cars as much as you do.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button as="a" fill href="#/join">Join the club</Button>
          <Button as="a" href={INSTAGRAM} target="_blank" rel="noopener">Follow on Instagram ↗</Button>
        </div>
        <div className="road absolute inset-x-0 bottom-0 opacity-70" aria-hidden="true" />
      </Reveal>
    </Section>
  );
}
