import { useState } from "react";
import { Button, Field } from "../components/ui";
import { formValues, safeUrl } from "../lib/format";

const MAX_VIDEO_MB = 20;

// "2026-12-21" + "06:00" -> "Sun, 21 Dec 2026, 6:00 AM". Always plain text, so Google Sheets can't turn it into a date.
function compose(date, time) {
  if (!date) return "";
  const [y, m, d] = date.split("-").map(Number);
  let out = new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  if (time) {
    const [h, min] = time.split(":").map(Number);
    out += ", " + new Date(2000, 0, 1, h, min).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  }
  return out;
}

const inputClass = "w-full rounded-sm border border-line bg-card px-3 py-2.5";

// onSubmit(values, { file, remove, video, removeVideo }) resolves true when saved. Used for both publishing and editing.
export default function EventForm({ initial = {}, submitLabel, onSubmit, onCancel }) {
  const [when, setWhen] = useState(initial.when ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [kind, setKind] = useState(initial.kind || "CAR MEET");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = Boolean(initial.title);
  const image = safeUrl(initial.image);
  const hasVideo = Boolean(safeUrl(initial.video));
  const isDrive = kind === "DRIVE";

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.elements.photo.files[0];
    const video = form.elements.videoFile.files[0];
    const remove = Boolean(form.elements.removePhoto?.checked);
    const removeVideo = Boolean(form.elements.removeVideo?.checked);
    const { photo, removePhoto, videoFile, removeVideo: _rv, ...values } = formValues(form);
    values.kind = kind;
    if (video && video.size > MAX_VIDEO_MB * 1024 * 1024) {
      setError(`That video is over ${MAX_VIDEO_MB} MB. Please use a shorter or smaller clip.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      if ((await onSubmit(values, { file, remove, video, removeVideo })) && !isEdit) {
        form.reset();
        setWhen("");
        setDate("");
        setTime("");
        setKind("CAR MEET");
      }
    } catch {
      setError("Couldn’t upload that file. Check the format (JPG/PNG, MP4/WebM) or try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Title" name="title" required maxLength="120" defaultValue={initial.title ?? ""} />

      <label className="grid gap-1 font-medium">
        Type
        <select
          name="kind"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className={inputClass}
        >
          <option value="CAR MEET">Meet</option>
          <option value="DRIVE">Drive</option>
        </select>
      </label>

      <Field label="Pick a date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setWhen(compose(e.target.value, time)); }} />
      <Field label="Pick a time (optional)" type="time" value={time} onChange={(e) => { setTime(e.target.value); setWhen(compose(date, e.target.value)); }} />

      <div className="sm:col-span-2">
        <Field
          label="Shown on the website as (you can also type your own, e.g. Every Sunday)"
          name="when"
          value={when}
          onChange={(e) => setWhen(e.target.value)}
          maxLength="120"
        />
      </div>

      <Field label="Where / Location name" name="where" maxLength="120" defaultValue={initial.where ?? ""} />
      <Field label="Price (0 for free)" name="price" maxLength="20" defaultValue={initial.price ?? ""} />

      {isDrive && (
        <>
          <Field label="Meeting point (Google Maps link)" name="meeting" maxLength="300" defaultValue={initial.meeting ?? ""} />
          <Field label="Starting point (Google Maps link)" name="start" maxLength="300" defaultValue={initial.start ?? ""} />
          <Field label="Ending point (Google Maps link)" name="end" maxLength="300" defaultValue={initial.end ?? ""} />
        </>
      )}

      <div className="sm:col-span-2">
        <Field label="Description" name="description" rows="3" maxLength="500" defaultValue={initial.description ?? ""} />
      </div>

      <div className="sm:col-span-2">
        <Field label="More info link (https)" name="url" maxLength="300" defaultValue={initial.url ?? ""} />
      </div>

      <div className="sm:col-span-2">
        {hasVideo && (
          <label className="mb-3 flex items-center gap-2">
            <input type="checkbox" name="removeVideo" className="w-auto" /> Remove current video
          </label>
        )}
        <Field
          label={hasVideo ? "Replace video (optional, max 20 MB)" : "Event video (optional, max 20 MB)"}
          name="videoFile"
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
        />
      </div>

      <div className="sm:col-span-2">
        {image && (
          <div className="mb-3 flex items-center gap-3">
            <img src={image} alt="" className="h-16 w-28 object-cover" />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="removePhoto" className="w-auto" /> Remove current photo
            </label>
          </div>
        )}
        <Field
          label={image ? "Replace photo (optional)" : "Event photo (optional)"}
          name="photo"
          type="file"
          accept="image/*"
        />
      </div>

      {error && <p role="alert" className="font-bold text-brand sm:col-span-2">{error}</p>}

      <div className="flex gap-3 sm:col-span-2">
        <Button fill type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
        {onCancel && <Button type="button" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
