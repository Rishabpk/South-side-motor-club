import { Fragment, useCallback, useEffect, useState } from "react";
import { Button, Field } from "../components/ui";
import { adminCall } from "../lib/api";
import { formValues, safeUrl } from "../lib/format";
import { compress } from "../lib/image";

const EVENT_FIELDS = [
  ["title", "Title", true], ["kind", "Type (Drive, Car meet…)"], ["when", "When (e.g. Sun 21 Dec, 6 AM)"],
  ["where", "Where"], ["price", "Price (0 for free)"], ["url", "More info link (https)"],
];

function AddEvent({ onUpload, onAdd }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.elements.photo.files[0];
    const { photo, ...values } = formValues(form); // `photo` is the file box, sent separately below
    setBusy(true);
    setError("");
    try {
      if (file) values.image = await onUpload(await compress(file));
      if (await onAdd(values)) form.reset();
    } catch {
      setError("Couldn’t upload that photo. Try a JPG or PNG, or try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mb-8 grid gap-4 border border-line bg-card p-4 sm:grid-cols-2">
      <h3 className="font-display text-xl font-extrabold sm:col-span-2">Publish an event</h3>
      {EVENT_FIELDS.map(([name, label, required]) => <Field key={name} label={label} name={name} required={required} maxLength="120" />)}
      <div className="sm:col-span-2"><Field label="Event photo (optional)" name="photo" type="file" accept="image/*" /></div>
      {error && <p role="alert" className="font-bold text-brand sm:col-span-2">{error}</p>}
      <Button fill type="submit" disabled={busy} className="sm:col-span-2 sm:justify-self-start">{busy ? "Publishing…" : "Publish event"}</Button>
    </form>
  );
}

function Card({ row, panel, onAct }) {
  const [note, setNote] = useState(row.message || "");
  const [busy, setBusy] = useState(false);
  const run = async (action) => { setBusy(true); await onAct(row, action.values(note)); setBusy(false); };
  const image = safeUrl(row.image);
  const state = panel.statusText ? panel.statusText(row) : panel.status.map((k) => `${k.replace("_", " ")}: ${row[k] || "—"}`).join(" · ");

  return (
    <div className="border border-line bg-card p-4">
      {image && <img src={image} alt="" loading="lazy" className="mb-3 aspect-video w-full object-cover" />}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {panel.fields.map(([key, label]) => {
          const value = String(row[key] ?? "");
          return (
            <Fragment key={key}>
              <dt className="text-mute">{label}</dt>
              <dd className="break-words">{safeUrl(value) ? <a href={value} target="_blank" rel="noopener" className="underline">Open link</a> : value}</dd>
            </Fragment>
          );
        })}
      </dl>
      <p className="mt-3 font-bold">{state}</p>
      {panel.note && <div className="mt-3"><Field label="Message to the applicant" value={note} onChange={(e) => setNote(e.target.value)} maxLength="200" /></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {panel.actions.map((a) => <Button key={a.label} small disabled={busy} onClick={() => run(a)}>{a.label}</Button>)}
      </div>
    </div>
  );
}

export default function Panel({ panel, session, onLogout }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [published, setPublished] = useState(false);

  const call = useCallback(async (body) => {
    try {
      const r = await adminCall({ name: session.name, code: session.code, tab: panel.tab, ...body });
      if (r.error === "auth") { onLogout(); return null; }
      if (r.error) { setError("Something went wrong. Try again."); return null; }
      setError("");
      return r;
    } catch {
      setError("Couldn’t reach the sheet. Try again.");
      return null;
    }
  }, [panel.tab, session, onLogout]);

  const load = useCallback(async () => { const r = await call({ op: "list" }); if (r) setRows(r.rows); }, [call]);
  useEffect(() => { load(); }, [load]);

  const act = async (row, values) => { if (await call({ op: "update", row: row._row, values })) load(); };
  const upload = async (data) => {
    const r = await call({ op: "uploadImage", data });
    if (!r) throw new Error("upload failed");
    return r.url;
  };
  const add = async (values) => {
    if (!(await call({ op: "addEvent", values }))) return false;
    setPublished(true);
    load();
    return true;
  };

  return (
    <div>
      {panel.add && <AddEvent onUpload={upload} onAdd={add} />}
      {published && (
        <p role="status" className="mb-4 font-bold">
          Published. It’s live on the website now.{" "}
          <a href="./" target="_blank" rel="noopener" className="underline">View website ↗</a>
        </p>
      )}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-mute">{rows ? `${rows.length} ${panel.label.toLowerCase()}` : "Loading…"}</span>
        <Button small onClick={load}>Refresh</Button>
      </div>
      {error && <p role="alert" className="mb-4 font-bold text-brand">{error}</p>}
      {rows && rows.length === 0 && <p className="text-mute">Nothing here yet.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {rows?.map((r) => <Card key={r._row} row={r} panel={panel} onAct={act} />)}
      </div>
    </div>
  );
}
