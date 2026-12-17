import { useState } from "react";
import { Button, Field } from "../components/ui";
import { formValues, safeUrl } from "../lib/format";

const FIELDS = [["title", "Title", true], ["kind", "Type (Drive, Car meet…)"], ["where", "Where"], ["price", "Price (0 for free)"], ["url", "More info link (https)"]];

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

// onSubmit(values, { file, remove }) resolves true when saved. Used for both publishing and editing.
export default function EventForm({ initial = {}, submitLabel, onSubmit, onCancel }) {
  const [when, setWhen] = useState(initial.when ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = Boolean(initial.title);
  const image = safeUrl(initial.image);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.elements.photo.files[0];
    const remove = Boolean(form.elements.removePhoto?.checked);
    const { photo, removePhoto, ...values } = formValues(form); // file boxes are handled separately
    setBusy(true);
    setError("");
    try {
      if ((await onSubmit(values, { file, remove })) && !isEdit) {
        form.reset();
        setWhen(""); setDate(""); setTime("");
      }
    } catch {
      setError("Couldn’t upload that photo. Try a JPG or PNG, or try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {FIELDS.slice(0, 2).map(([name, label, required]) => (
        <Field key={name} label={label} name={name} required={required} maxLength="120" defaultValue={initial[name] ?? ""} />
      ))}
      <Field label="Pick a date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setWhen(compose(e.target.value, time)); }} />
      <Field label="Pick a time (optional)" type="time" value={time} onChange={(e) => { setTime(e.target.value); setWhen(compose(date, e.target.value)); }} />
      <div className="sm:col-span-2">
        <Field label="Shown on the website as (you can also type your own, e.g. Every Sunday)" name="when" value={when} onChange={(e) => setWhen(e.target.value)} maxLength="120" />
      </div>
      {FIELDS.slice(2).map(([name, label]) => (
        <Field key={name} label={label} name={name} maxLength="120" defaultValue={initial[name] ?? ""} />
      ))}
      <div className="sm:col-span-2">
        {image && (
          <div className="mb-3 flex items-center gap-3">
            <img src={image} alt="" className="h-16 w-28 object-cover" />
            <label className="flex items-center gap-2"><input type="checkbox" name="removePhoto" className="w-auto" /> Remove current photo</label>
          </div>
        )}
        <Field label={image ? "Replace photo (optional)" : "Event photo (optional)"} name="photo" type="file" accept="image/*" />
      </div>
      {error && <p role="alert" className="font-bold text-brand sm:col-span-2">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <Button fill type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
        {onCancel && <Button type="button" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
