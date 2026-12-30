import { useState } from "react";
import { Button, Field, Select } from "../components/ui";
import { eventType } from "../lib/events";
import { formatWhen, formValues, safeUrl } from "../lib/format";
import { MAX_VIDEO_MB } from "../lib/image";

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

// Parses formatted text like "Wed, 23 Dec 2026, 4:07 PM" back into { date: "2026-12-23", time: "16:07" }
function parseInitialWhen(raw) {
  const clean = formatWhen(raw);
  const m = /(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})(?:,\s*(\d{1,2}):(\d{2})\s*(AM|PM))?/i.exec(clean);
  if (!m) return { date: "", time: "", text: clean };
  const day = String(m[1]).padStart(2, "0");
  const mon = String(MONTHS[m[2].toLowerCase()] || 1).padStart(2, "0");
  const date = `${m[3]}-${mon}-${day}`;
  let time = "";
  if (m[4] && m[5]) {
    let h = Number(m[4]);
    const ap = (m[6] || "").toUpperCase();
    if (ap === "PM" && h < 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    time = `${String(h).padStart(2, "0")}:${m[5]}`;
  }
  return { date, time, text: clean };
}

// "2026-12-21" + "06:00" -> "Mon, 21 Dec 2026, 6:00 AM". Always plain text, so Google Sheets can't turn it into a date value.
function compose(date, time) {
  if (!date) return "";
  const [y, m, d] = date.split("-").map(Number);
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
      .formatToParts(new Date(y, m - 1, d)).map((x) => [x.type, x.value])
  );
  let out = `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
  if (time) {
    const [h, min] = time.split(":").map(Number);
    out += `, ${h % 12 || 12}:${String(min).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  }
  return out;
}

const Wide = ({ children }) => <div className="sm:col-span-2">{children}</div>;

// onSubmit(values, { file, videoFile, remove, removeVideo }) resolves true when saved. Used for publishing and editing.
export default function EventForm({ initial = {}, submitLabel, onSubmit, onCancel }) {
  const parsed = parseInitialWhen(initial.when);
  const [kind, setKind] = useState(eventType(initial.kind));
  const [when, setWhen] = useState(parsed.text);
  const [date, setDate] = useState(parsed.date);
  const [time, setTime] = useState(parsed.time);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = Boolean(initial.title);
  const drive = kind === "Drive";
  const image = safeUrl(initial.image);
  const video = safeUrl(initial.video);
  const d = (key) => initial[key] ?? "";

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.elements.photo.files[0];
    const videoFile = form.elements.videoFile.files[0];
    const remove = Boolean(form.elements.removePhoto?.checked);
    const removeVideo = Boolean(form.elements.removeVideo?.checked);
    // File boxes are handled separately, so they are dropped from the text values.
    const { photo, videoFile: _v, removePhoto, removeVideo: _rv, ...values } = formValues(form);
    setBusy(true);
    setError("");
    try {
      if ((await onSubmit(values, { file, videoFile, remove, removeVideo })) && !isEdit) {
        form.reset();
        setWhen(""); setDate(""); setTime("");
      }
    } catch (err) {
      setError(err?.message || "Couldn’t save. Try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Select label="Type" name="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
        <option>Meet</option>
        <option>Drive</option>
      </Select>
      <Field label="Title" name="title" required maxLength="120" defaultValue={d("title")} />

      <Field label="Pick a date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setWhen(compose(e.target.value, time)); }} />
      <Field label="Pick a time (optional)" type="time" value={time} onChange={(e) => { setTime(e.target.value); setWhen(compose(date, e.target.value)); }} />
      <Wide>
        <Field label="Shown on the website as (or type your own, e.g. Every Sunday)" name="when" value={when} onChange={(e) => setWhen(e.target.value)} maxLength="120" />
      </Wide>

      <Field label={drive ? "Meeting point name" : "Venue name"} name="where" maxLength="120" defaultValue={d("where")} />
      <Field label={drive ? "Meeting point (Google Maps link)" : "Venue (Google Maps link)"} name="url" maxLength="800" defaultValue={d("url")} />

      {drive ? (
        <>
          <Field label="Starting point name" name="start_name" maxLength="120" defaultValue={d("start_name")} />
          <Field label="Ending point name" name="end_name" maxLength="120" defaultValue={d("end_name")} />
          <Wide>
            <Field
              label="Route Map: Start to Finish (Google Maps link)"
              name="start_link"
              maxLength="800"
              defaultValue={d("start_link") || d("end_link")}
            />
          </Wide>
        </>
      ) : (
        <Wide>
          <Field label="Area (e.g. ECR, OMR)" name="area" maxLength="60" defaultValue={d("area")} />
        </Wide>
      )}

      <Wide>
        <Field label={`What is this ${drive ? "drive" : "meet"} about?`} name="description" rows="4" maxLength="1500" defaultValue={d("description")} />
      </Wide>

      <Wide>
        {image && (
          <div className="mb-3 flex items-center gap-3">
            <img src={image} alt="" className="h-16 w-28 bg-line object-contain" />
            <label className="flex items-center gap-2"><input type="checkbox" name="removePhoto" className="w-auto" /> Remove current photo</label>
          </div>
        )}
        <Field label={image ? "Replace photo (optional)" : "Photo (optional)"} name="photo" type="file" accept="image/*" />
      </Wide>
      <Wide>
        {video && (
          <div className="mb-3 flex items-center gap-3">
            <video src={video} muted playsInline preload="metadata" className="h-16 w-28 bg-line object-cover" />
            <label className="flex items-center gap-2"><input type="checkbox" name="removeVideo" className="w-auto" /> Remove current video</label>
          </div>
        )}
        <Field label={`${video ? "Replace video" : "Video"}, short clip up to ${MAX_VIDEO_MB} MB (optional)`} name="videoFile" type="file" accept="video/mp4,video/webm" />
        <p className="mt-1 text-sm text-mute">It plays when someone hovers over the {drive ? "drive" : "event"}, and the photo shows the rest of the time.</p>
      </Wide>

      {error && <p role="alert" className="font-bold text-brand sm:col-span-2">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <Button fill type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
        {onCancel && <Button type="button" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
