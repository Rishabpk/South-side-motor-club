import { Fragment, useCallback, useEffect, useState } from "react";
import { Button, Field } from "../components/ui";
import { adminCall } from "../lib/api";
import { safeUrl } from "../lib/format";
import { compress, toDataUrl } from "../lib/image";
import EventForm from "./EventForm";

function drivePreviewUrl(url) {
  const m = /(?:drive\.google\.com\/(?:file\/d\/|uc\?.*id=))([a-zA-Z0-9_-]+)/.exec(url);
  return m ? ["https://drive.", "google.com", "/file/d/", m[1], "/preview"].join("") : "";
}

function Card({ row, panel, onAct, onSave, onRemove }) {
  const [note, setNote] = useState(row.message || "");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("view"); // view | edit | confirm
  const run = async (action) => { setBusy(true); await onAct(row, action.values(note)); setBusy(false); };
  const remove = async () => { setBusy(true); await onRemove(row); setBusy(false); };
  const image = safeUrl(row.image);
  const video = safeUrl(row.video);
  const driveEmbed = video ? drivePreviewUrl(video) : "";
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
      {driveEmbed ? (
        <iframe
          src={driveEmbed}
          title={row.title || "Event video"}
          allow="autoplay"
          loading="lazy"
          className="mb-3 aspect-video w-full border-0"
        />
      ) : video ? (
        <video src={video} controls className="mb-3 aspect-video w-full object-cover" />
      ) : null}
      {!video && image && (
        <img src={image} alt="" loading="lazy" className="mb-3 aspect-video w-full object-cover" />
      )}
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

  const upload = async (file) => {
    const r = await call({ op: "uploadImage", data: await compress(file) });
    if (!r) throw new Error("upload failed");
    return r.url;
  };

  const uploadVideo = async (videoFile) => {
    const r = await call({
      op: "uploadVideo",
      data: await toDataUrl(videoFile),
      mimeType: videoFile.type,
      fileName: videoFile.name
    });
    if (!r) throw new Error("video upload failed");
    return r.url;
  };

  const publish = async (values, { file, video }) => {
    if (file) values.image = await upload(file);
    if (video) values.video = await uploadVideo(video);
    if (!(await call({ op: "addEvent", values }))) return false;
    setPublished(true);
    load();
    return true;
  };

  const save = async (row, values, { file, remove, video, removeVideo }) => {
    if (file) values.image = await upload(file);
    else if (remove) values.image = "";

    if (video) values.video = await uploadVideo(video);
    else if (removeVideo) values.video = "";

    if (!(await call({ op: "updateEvent", row: row._row, expect: row.title, values }))) return false;
    load();
    return true;
  };

  const removeEvent = async (row) => { if (await call({ op: "deleteEvent", row: row._row, expect: row.title })) load(); };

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
      <div className="grid gap-4 md:grid-cols-2">
        {rows?.map((r) => <Card key={r._row} row={r} panel={panel} onAct={act} onSave={save} onRemove={removeEvent} />)}
      </div>
    </div>
  );
}
