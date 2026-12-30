import { Fragment, useCallback, useEffect, useState } from "react";
import { Button, Field, Pill } from "../components/ui";
import { adminCall } from "../lib/api";
import { formValues, safeColor, safeUrl } from "../lib/format";
import { MAX_VIDEO_MB, compress } from "../lib/image";
import { parseVehicles } from "../pages/JoinPage";
import EventForm from "./EventForm";

const CLOUDINARY_CLOUD = "xizrvwk1";
const CLOUDINARY_PRESET = "southside_videos";

export async function uploadToCloudinary(file, resourceType = "video") {
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", CLOUDINARY_PRESET);

  const endpoint = new URL("/v1_1/" + CLOUDINARY_CLOUD + "/" + resourceType + "/upload", "https://api." + "cloudinary.com").href;
  const res = await fetch(endpoint, { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Couldn’t upload file. Check your Cloudinary preset and try again.");
  }
  return data.secure_url;
}

function GarageEditForm({ initial, onSave, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.elements.photo?.files?.[0];
    const { photo, ...values } = formValues(form);
    setBusy(true);
    setError("");
    try {
      if (file) {
        if (file.size > 20 * 1024 * 1024) throw new Error("Photo must be under 20 MB.");
        values.image = await uploadToCloudinary(file, "image");
      }
      const ok = await onSave(values);
      if (ok) onCancel();
    } catch (err) {
      setError(err?.message || "Couldn’t save changes.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Car or Bike" name="car" required maxLength="80" defaultValue={initial.car || ""} />
      <Field label="Owner Name" name="owner" required maxLength="60" defaultValue={initial.owner || ""} />
      <Field label="Colour" name="color" type="color" defaultValue={safeColor(initial.color)} />
      <Field label="Modifications" name="note" maxLength="140" defaultValue={initial.note || ""} />
            <div className="sm:col-span-2">
        {safeUrl(initial.image) && (
          <img src={safeUrl(initial.image)} alt={initial.car || ""} className="mb-3 h-24 w-40 rounded-sm border border-line bg-bg object-contain" />
        )}
        <Field label="Replace Photo (optional, max 20 MB)" name="photo" type="file" accept="image/*" />
      </div>
      {error && <p role="alert" className="font-bold text-brand sm:col-span-2">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <Button fill type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
        <Button type="button" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

// Turns the raw state text into a friendly label and a colour.
const prettyState = (s) =>
  s.replace(/^status: —$/, "Pending").replace(/^status: /, "")
    .replace(/^approved: yes$/, "Shown in garage").replace(/^approved: no$/, "Hidden").replace(/^approved: —$/, "Pending");
const nice = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const stateTone = (s) => (/declined|hidden/i.test(s) ? "bad" : /approved|live|shown|paid/i.test(s) ? "good" : "wait");

function Card({ row, panel, onAct, onSave, onRemove }) {
  const [note, setNote] = useState(row.message || "");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("view");

  const appVehicles = panel.tab === "Applications" ? parseVehicles(row) : [];
  const image = safeUrl(row.image) || safeUrl(appVehicles[0]?.image);

  const run = async (action) => {
    setBusy(true);
    if (action.op === "approveApplication") {
      const rides = appVehicles.map((v) => ({
        car: v.car,
        owner: row.name,
        color: v.color || "#c9231f",
        note: [v.colorName, v.mods].filter(Boolean).join(" · "),
        image: v.image || "",
      }));
      await onAct(row, { op: "approveApplication", message: note, rides });
    } else {
      await onAct(row, { values: action.values(note) });
    }
    setBusy(false);
  };

  const remove = async () => { setBusy(true); await onRemove(row); setBusy(false); };
  const state = panel.statusText ? panel.statusText(row) : panel.status.map((k) => `${k.replace("_", " ")}: ${row[k] || "—"}`).join(" · ");

  if (mode === "edit") {
    return (
      <div className="rounded-2xl border border-line bg-card p-5 md:col-span-2">
        <h3 className="font-display mb-4 text-xl font-extrabold">
          {panel.tab === "Garage" ? "Edit vehicle" : "Edit event"}
        </h3>
        {panel.tab === "Garage" ? (
          <GarageEditForm
            initial={row}
            onCancel={() => setMode("view")}
            onSave={(values) => onSave(row, values, {})}
          />
        ) : (
          <EventForm
            initial={row} submitLabel="Save changes" onCancel={() => setMode("view")}
            onSubmit={async (values, opts) => { const ok = await onSave(row, values, opts); if (ok) setMode("view"); return ok; }}
          />
        )}
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      {panel.tab === "Applications" && appVehicles.length > 0 ? (
        <div className={`mb-3 grid gap-2 ${appVehicles.length > 1 ? "grid-cols-2" : ""}`}>
          {appVehicles.map((v, i) => (
            <div key={i} className="overflow-hidden border border-line bg-bg">
              {safeUrl(v.image) && (
                <img src={safeUrl(v.image)} alt={v.car} loading="lazy" className="aspect-video w-full object-contain" />
              )}
              <div className="p-2.5 text-sm">
                <p className="font-bold">{v.car}</p>
                {v.colorName && <p className="text-mute">Colour: {v.colorName}</p>}
                {v.mods && <p className="text-mute">{v.mods}</p>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        image && <img src={image} alt="" loading="lazy" className="mb-3 aspect-video w-full bg-bg object-contain" />
      )}

      <div className="mb-3 flex items-start justify-between gap-3">
        <h4 className="font-display text-lg leading-tight font-extrabold [font-stretch:110%]">{row.title || row.name || row.car}</h4>
        <span className="shrink-0"><Pill tone={stateTone(prettyState(state))}>{nice(prettyState(state))}</Pill></span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {panel.fields.filter(([key]) => String(row[key] ?? "") !== "" && !(appVehicles.length && (key === "car" || key === "mods"))).map(([key, label]) => {
          const value = String(row[key] ?? "");
          return (
            <Fragment key={key}>
              <dt className="text-mute">{label}</dt>
              <dd className="break-words">{safeUrl(value) ? <a href={value} target="_blank" rel="noopener" className="underline">Open link</a> : value}</dd>
            </Fragment>
          );
        })}
      </dl>
            {panel.note && <div className="mt-3"><Field label="Message to the applicant" value={note} onChange={(e) => setNote(e.target.value)} maxLength="200" /></div>}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {panel.edit && <Button small disabled={busy} onClick={() => setMode("edit")}>Edit</Button>}
        {panel.actions.filter((a) => !a.when || a.when(row)).map((a) => <Button key={a.label} small disabled={busy} onClick={() => run(a)}>{a.label}</Button>)}
        {panel.remove && <Button small disabled={busy} onClick={() => setMode("confirm")}>Delete</Button>}
      </div>
      {mode === "confirm" && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="font-bold">Delete “{row.title || row.car || row.name}” permanently? This can’t be undone.</p>
          <div className="mt-2 flex gap-2">
            <Button small fill disabled={busy} onClick={remove}>Yes, delete</Button>
            <Button small onClick={() => setMode("view")}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Panel({ panel, session, onLogout }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [published, setPublished] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const call = useCallback(async (body) => {
    try {
      const r = await adminCall({ name: session.name, code: session.code, tab: panel.tab, ...body });
      if (r.error === "auth") { onLogout(); return null; }
      if (r.error === "changed") { setError("Someone else changed this list. Press Refresh, then try again."); return null; }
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

  const act = async (row, payload) => {
    const body = payload.op
      ? { op: payload.op, row: row._row, message: payload.message, rides: payload.rides }
      : { op: "update", row: row._row, values: payload.values };
    if (await call(body)) load();
  };

    const upload = async (file, type) => {
    if (type === "video") {
      if (file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`That video is over ${MAX_VIDEO_MB} MB. Use a shorter or smaller clip.`);
      return uploadToCloudinary(file, "video");
    }
    if (file.size > 20 * 1024 * 1024) throw new Error("That photo is over 20 MB. Please pick a smaller image.");
    return uploadToCloudinary(file, "image");
  };
  const withMedia = async (values, { file, videoFile, remove, removeVideo }) => {
    const v = { ...values };
    if (file) v.image = await upload(file, "image");
    else if (remove) v.image = "";
    if (videoFile) v.video = await upload(videoFile, "video");
    else if (removeVideo) v.video = "";
    return v;
  };

  const publish = async (values, opts) => {
    if (!(await call({ op: "addEvent", values: await withMedia(values, opts) }))) return false;
    setPublished(true);
    setFormOpen(false);
    load();
    return true;
  };

  const save = async (row, values, opts) => {
    if (panel.tab === "Garage") {
      if (!(await call({ op: "update", row: row._row, values }))) return false;
      load();
      return true;
    }
    if (!(await call({ op: "updateEvent", row: row._row, expect: row.title, values: await withMedia(values, opts) }))) return false;
    load();
    return true;
  };

  const removeRow = async (row) => {
    const op = panel.tab === "Events" ? "deleteEvent" : "deleteRow";
    if (await call({ op, row: row._row, expect: row.title })) load();
  };

   const visibleRows = rows && (panel.filter ? rows.filter(panel.filter) : rows);

  const groups = visibleRows && (panel.groups
    ? panel.groups.map(([key, label]) => [label, visibleRows.filter((r) => panel.groupOf(r) === key)]).filter(([, list]) => list.length)
    : [["", visibleRows]]);

  return (
    <div>
      {panel.add && (
        <div className="mb-8 rounded-2xl border border-line bg-card">
          <button
            type="button" aria-expanded={formOpen} onClick={() => setFormOpen(!formOpen)}
            className="flex w-full cursor-pointer flex-col items-start gap-1 p-5 text-left sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="font-display text-xl font-extrabold">＋ Publish an event</span>
            <span className="text-sm text-mute">{formOpen ? "Close" : "Add a meet or a drive"}</span>
          </button>
          {formOpen && (
            <div className="border-t border-line p-5">
              <EventForm submitLabel="Publish event" onSubmit={publish} />
            </div>
          )}
        </div>
      )}
      {published && (
        <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 font-bold text-emerald-400">
          Published. It’s live on the website now.{" "}
          <a href="./" target="_blank" rel="noopener" className="underline">View website ↗</a>
        </p>
      )}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-mute">{visibleRows ? `${visibleRows.length} ${panel.noun}${visibleRows.length === 1 ? "" : "s"}` : "Loading…"}</span>
        <Button small onClick={load}>Refresh</Button>
      </div>
      {error && <p role="alert" className="mb-4 font-bold text-brand">{error}</p>}
      {visibleRows && visibleRows.length === 0 && <p className="text-mute">Nothing here yet.</p>}
      {groups?.map(([label, list]) => (
        <div key={label} className="mb-8">
          {label && <h3 className="font-display mb-3 text-xl font-extrabold">{label} <span className="text-mute">({list.length})</span></h3>}
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((r) => <Card key={r._row} row={r} panel={panel} onAct={act} onSave={save} onRemove={removeRow} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
