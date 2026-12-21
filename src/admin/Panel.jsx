import { Fragment, useCallback, useEffect, useState } from "react";
import { Button, Field } from "../components/ui";
import { adminCall } from "../lib/api";
import { safeUrl } from "../lib/format";
import { MAX_VIDEO_MB, compress } from "../lib/image";
import EventForm from "./EventForm";

const CLOUDINARY_CLOUD = "xizrvwk1";
const CLOUDINARY_PRESET = "southside_videos";

async function uploadVideoToCloudinary(file) {
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", CLOUDINARY_PRESET);

  const endpoint = new URL("/v1_1/" + CLOUDINARY_CLOUD + "/video/upload", "https://api." + "cloudinary.com").href;
  const res = await fetch(endpoint, { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Couldn’t upload the video. Check your Cloudinary preset and try again.");
  }
  return data.secure_url;
}

function Card({ row, panel, onAct, onSave, onRemove }) {
  const [note, setNote] = useState(row.message || "");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("view"); // view | edit | confirm
  const run = async (action) => { setBusy(true); await onAct(row, action.values(note)); setBusy(false); };
  const remove = async () => { setBusy(true); await onRemove(row); setBusy(false); };
  const image = safeUrl(row.image);
  const state = panel.statusText ? panel.statusText(row) : panel.status.map((k) => `${k.replace("_", " ")}: ${row[k] || "—"}`).join(" · ");

  if (mode === "edit") {
    return (
      <div className="border border-line bg-card p-4 md:col-span-2">
        <h3 className="font-display mb-4 text-xl font-extrabold">Edit event</h3>
        <EventForm
          initial={row} submitLabel="Save changes" onCancel={() => setMode("view")}
          onSubmit={async (values, opts) => { const ok = await onSave(row, values, opts); if (ok) setMode("view"); return ok; }}
        />
      </div>
    );
  }

  return (
    <div className="border border-line bg-card p-4">
      {image && <img src={image} alt="" loading="lazy" className="mb-3 aspect-video w-full object-cover" />}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {panel.fields.filter(([key]) => String(row[key] ?? "") !== "").map(([key, label]) => {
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
        {panel.edit && <Button small disabled={busy} onClick={() => setMode("edit")}>Edit</Button>}
        {panel.actions.map((a) => <Button key={a.label} small disabled={busy} onClick={() => run(a)}>{a.label}</Button>)}
        {panel.remove && <Button small disabled={busy} onClick={() => setMode("confirm")}>Remove</Button>}
      </div>
      {mode === "confirm" && (
        <div className="mt-3 border-t border-line pt-3">
          <p className="font-bold">Remove “{row.title}” for good? This can’t be undone.</p>
          <div className="mt-2 flex gap-2">
            <Button small fill disabled={busy} onClick={remove}>Yes, remove</Button>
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

  const act = async (row, values) => { if (await call({ op: "update", row: row._row, values })) load(); };

  // Photos go to Apps Script. Videos go directly to Cloudinary for smooth streaming.
  const upload = async (file, type) => {
    if (type === "video") {
      if (file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`That video is over ${MAX_VIDEO_MB} MB. Use a shorter or smaller clip.`);
      return uploadVideoToCloudinary(file);
    }
    let data;
    try { data = await compress(file); }
    catch { throw new Error("That photo couldn’t be read. Try a JPG or PNG."); }
    const r = await call({ op: "uploadMedia", data });
    if (!r) throw new Error("Couldn’t upload the file. Check your connection and try again.");
    return r.url;
  };
  // Adds the uploaded photo/video links to the form values. Left out = the sheet keeps what it already has.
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
    load();
    return true;
  };
  const save = async (row, values, opts) => {
    // `expect` makes the sheet refuse the change if the row moved since this list loaded.
    if (!(await call({ op: "updateEvent", row: row._row, expect: row.title, values: await withMedia(values, opts) }))) return false;
    load();
    return true;
  };
  const removeEvent = async (row) => { if (await call({ op: "deleteEvent", row: row._row, expect: row.title })) load(); };

  const groups = rows && (panel.groups
    ? panel.groups.map(([key, label]) => [label, rows.filter((r) => panel.groupOf(r) === key)]).filter(([, list]) => list.length)
    : [["", rows]]);

  return (
    <div>
      {panel.add && (
        <div className="mb-8 border border-line bg-card p-4">
          <h3 className="font-display mb-4 text-xl font-extrabold">Publish an event</h3>
          <EventForm submitLabel="Publish event" onSubmit={publish} />
        </div>
      )}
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
      {groups?.map(([label, list]) => (
        <div key={label} className="mb-8">
          {label && <h3 className="font-display mb-3 text-xl font-extrabold">{label} <span className="text-mute">({list.length})</span></h3>}
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((r) => <Card key={r._row} row={r} panel={panel} onAct={act} onSave={save} onRemove={removeEvent} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
