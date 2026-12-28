import PageHeader from "../components/PageHeader";
import { Button, Field, Section } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { useStored } from "../hooks/useStored";
import { post } from "../lib/api";
import { formValues, safeColor } from "../lib/format";

const toRides = (rows) =>
  rows.map((r) => ({ car: String(r.car), owner: String(r.owner), color: safeColor(r.color), note: String(r.note || "") }));

export default function GaragePage({ notify }) {
  const approved = useApi("action=garage", [], toRides);
  const [mine, saveMine] = useStored("ssmc-rides");
  const rides = [...approved, ...mine.map((r) => ({ ...r, pending: true }))];

  function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = formValues(form);
    saveMine([v, ...mine].slice(0, 6));
    post("ride", [v.car, v.owner, v.color, v.note]);
    form.reset();
    notify("Added. It shows for everyone once approved.");
  }

  return (
    <Section>
      <PageHeader title="The member garage">Add your ride. The admins approve it before it appears for everyone.</PageHeader>
      <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <form onSubmit={submit} className="grid content-start gap-4">
          <Field label="Car or bike" name="car" required maxLength="40" placeholder="e.g. Mahindra Thar" />
          <Field label="Your first name" name="owner" required maxLength="24" />
          <Field label="Paint colour" name="color" type="color" defaultValue="#c9231f" />
          <Field label="One line about it" name="note" maxLength="80" placeholder="Stock, modified, work in progress…" />
          <Button fill type="submit">Add to garage</Button>
        </form>
        <div className="grid content-start gap-4 [grid-template-columns:repeat(auto-fill,minmax(210px,1fr))]" aria-live="polite">
          {rides.length === 0 && (
            <div className="border-2 border-dashed border-line p-6 text-mute [grid-column:1/-1]">No rides yet. Add yours and be the first in the garage.</div>
          )}
          {rides.map((r, i) => (
            <div key={i} className="border border-l-8 border-line bg-card p-4" style={{ borderLeftColor: safeColor(r.color) }}>
              <b className="font-display block text-lg font-extrabold">{r.car}</b>
              <small className="text-mute">Owner: {r.owner}{r.pending ? " · waiting for approval" : ""}</small>
              {r.note && <p className="mt-2">{r.note}</p>}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
