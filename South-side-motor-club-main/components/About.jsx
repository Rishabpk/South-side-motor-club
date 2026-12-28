import { ABOUT } from "../config";
import { H2, Section } from "./ui";

export default function About() {
  return (
    <Section>
      <H2>What we do</H2>
      <div className="grid border-t-2 border-fg md:grid-cols-2">
        {ABOUT.map((item) => (
          <div key={item.title} className="border-b border-line py-5 last:border-b-0 md:border-r md:border-b-0 md:px-6 md:first:pl-0 md:last:border-r-0">
            <h3 className="font-display mb-3 text-2xl font-extrabold [font-stretch:110%]">{item.title}</h3>
            <p className="text-mute">{item.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
