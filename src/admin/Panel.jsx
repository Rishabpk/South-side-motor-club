import { Fragment, useCallback, useEffect, useState } from "react";
import { Button, Field } from "../components/ui";
import { adminCall } from "../lib/api";
import { formValues, safeColor, safeUrl } from "../lib/format";
import { MAX_VIDEO_MB, compress } from "../lib/image";
import { parseVehicles } from "../pages/JoinPage";
import EventForm from "./EventForm";

const CLOUDINARY_CLOUD = "xizrvwk1";
const CLOUDINARY_PRESET = "southside_videos";

async function uploadToCloudinary(file, resourceType = "video") {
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
      <div className="border border-line bg-card p-4 md:col-span-2">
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
