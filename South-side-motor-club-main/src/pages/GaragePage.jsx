import PageHeader from "../components/PageHeader";
import { Section } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { safeColor, safeUrl } from "../lib/format";

const toRides = (rows) =>
  rows.map((r) => ({
    car: String(r.car || ""),
    owner: String(r.owner || ""),
    color: safeColor(r.color),
    note: String(r.note || ""),
    image: safeUrl(r.image),
  }));

export default function GaragePage() {
  const rides = useApi("action=garage", null, toRides);

  return (
    <Section>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <PageHeader title="The member garage">
            Approved luxury, sports, and supercars of Southside Motor Club.
          </PageHeader>
          <a href="#/join" className="mb-8 inline-block rounded-sm bg-brand px-4 py-2.5 text-sm font-bold text-white uppercase transition hover:opacity-90">
            Apply to Join →
          </a>
        </div>

        {rides === null && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-[4/3] rounded-sm bg-line motion-safe:animate-pulse" />
            ))}
          </div>
        )}

        {rides?.length === 0 && (
          <div className="rounded-sm border-2 border-dashed border-line p-10 text-center text-mute">
            No member rides showcased yet. Apply via <a href="#/join" className="font-bold text-fg underline">Join Us</a> to be featured.
          </div>
        )}

        {rides?.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rides.map((r, i) => (
              <article key={i} className="flex flex-col overflow-hidden rounded-sm border border-line bg-card">
                <div className="relative aspect-video overflow-hidden bg-line">
                  {r.image ? (
                    <img src={r.image} alt={r.car} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="display grid h-full place-items-center text-2xl text-mute">SOUTHSIDE</div>
                  )}
                  <span
                    className="absolute right-3 bottom-3 h-4 w-4 rounded-full border-2 border-white shadow"
                    style={{ backgroundColor: r.color }}
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-5">
                  <h2 className="font-display text-2xl font-extrabold uppercase [font-stretch:110%]">
                    {r.car}
                  </h2>
                  <p className="text-sm font-semibold text-mute">
                    Owner: <span className="text-fg">{r.owner}</span>
                  </p>
                  {r.note && (
                    <p className="mt-2 border-t border-line pt-2.5 text-sm leading-relaxed text-fg/85">
                      {r.note}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
