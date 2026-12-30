import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import { Button, Field, Section } from "../components/ui";
import { ADMIN_WHATSAPP } from "../config";
import { apply, findProfile, hasApi, post } from "../lib/api";
import { rid, safeColor, safeUrl } from "../lib/format";

const CLOUDINARY_CLOUD = "xizrvwk1";
const CLOUDINARY_PRESET = "southside_videos";
const MAX_PHOTO_MB = 20;
const STORE_KEY = "ssmc-member-profile";

const COLORS = [
  ["#111111", "Black"],
  ["#f5f5f5", "White"],
  ["#9ca3af", "Silver / Grey"],
  ["#c9231f", "Red"],
  ["#1d4ed8", "Blue"],
  ["#eab308", "Yellow"],
  ["#15803d", "Green"],
  ["#ea580c", "Orange"],
  ["#7e22ce", "Purple"],
];

const emptyRide = () => ({
  key: rid(5),
  car: "",
  color: "#c9231f",
  colorName: "Red",
  mods: "",
  image: "",
  file: null,
  preview: "",
});

async function uploadPhoto(file) {
  if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
    throw new Error(`Photo must be under ${MAX_PHOTO_MB} MB.`);
  }
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", CLOUDINARY_PRESET);
  const endpoint = new URL("/v1_1/" + CLOUDINARY_CLOUD + "/image/upload", "https://api." + "cloudinary.com").href;
  const res = await fetch(endpoint, { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Couldn’t upload photo. Please try again.");
  }
  return data.secure_url;
}

export function parseVehicles(row) {
  try {
    const parsed = JSON.parse(String(row.photos || ""));
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch { /* fallback */ }
  return row.car
    ? [{ car: String(row.car), color: "#c9231f", colorName: "", mods: String(row.mods || ""), image: safeUrl(row.photos) }]
    : [];
}
export default function JoinPage({ notify }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rides, setRides] = useState([emptyRide()]);
  const [editId, setEditId] = useState("");
  const [mode, setMode] = useState("new"); // "new" application, or "edit" an existing profile
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false); // this number already has a profile
  const [submittedId, setSubmittedId] = useState("");

  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupPin, setLookupPin] = useState("");
  const [auth, setAuth] = useState({ phone: "", pin: "" }); // what unlocked the loaded profile
  const [hasPin, setHasPin] = useState(false);
  const [pin, setPin] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupMsg, setLookupMsg] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (saved?.phone) setLookupPhone(String(saved.phone));
    } catch { /* ignore */ }
  }, []);

  const updateRide = (idx, patch) => {
    setRides((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const addRide = () => setRides((prev) => [...prev, emptyRide()]);
  const removeRide = (idx) => setRides((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));

  async function findMember(e) {
    e.preventDefault();
    const number = lookupPhone.trim();
    if (!number) return;
    if (!hasApi) return setLookupMsg("Lookup works once the club sheet is connected.");
    setLookupBusy(true);
    setLookupMsg("");
    try {
      const d = await findProfile({ phone: number, pin: lookupPin });
      if (d.status === "locked") {
        setLookupMsg("Too many wrong tries. Please wait an hour, or ask a club admin.");
      } else if (d.status === "unknown") {
        setLookupMsg("That number and PIN don’t match. Check both, or tap “Forgot PIN?”.");
      } else if (!d.record) {
        setLookupMsg("Couldn’t check right now. Try again in a moment.");
      } else {
        setAuth({ phone: number, pin: lookupPin });
        setHasPin(Boolean(d.hasPin));
        setPin("");
        const rec = d.record;
        setEditId(String(rec.id || ""));
        setName(String(rec.name || ""));
        setPhone(String(rec.phone || ""));
        const loaded = parseVehicles(rec).map((v) => ({
          ...emptyRide(),
          car: String(v.car || ""),
          color: safeColor(v.color),
          colorName: String(v.colorName || ""),
          mods: String(v.mods || ""),
          image: safeUrl(v.image),
        }));
        setRides(loaded.length ? loaded : [emptyRide()]);
        setLookupMsg(`Loaded profile (${rec.id}) · Status: ${d.status}. Edit your vehicles or add another car/bike below.`);
      }
    } catch {
      setLookupMsg("Couldn’t check right now. Try again in a moment.");
    }
    setLookupBusy(false);
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    setRegistered(false);

    if (phone.replace(/\D/g, "").length < 10) return setError("Please enter your full 10-digit WhatsApp number.");

    for (let i = 0; i < rides.length; i++) {
      if (!String(rides[i].car || "").trim()) {
        setError(`Please enter the Car or Bike name for Vehicle #${i + 1}.`);
        return;
      }
      if (!rides[i].file && !rides[i].image) {
        setError(`Please attach a photo (max 20 MB) for Vehicle #${i + 1}.`);
        return;
      }
    }

    setBusy(true);
    try {
      if (!editId && hasApi && (await apply({ check: true, phone: phone.trim() })) === "exists") {
        setRegistered(true);
        setBusy(false);
        return;
      }
      const uploadedRides = [];
      for (const r of rides) {
        const imageUrl = r.file ? await uploadPhoto(r.file) : r.image;
        uploadedRides.push({
          car: String(r.car || "").trim(),
          color: r.color,
          colorName: String(r.colorName || "").trim(),
          mods: String(r.mods || "").trim(),
          image: imageUrl,
        });
      }

      const appId = editId || `SSMC-${rid(6)}`;
      const cleanName = String(name || "").trim();
      const cleanPhone = String(phone || "").trim();
      const carSummary = uploadedRides.map((r) => `${r.car}${r.colorName ? ` (${r.colorName})` : ""}`).join(", ");
      const modsSummary = uploadedRides.map((r) => `${r.car}: ${r.mods || "Stock"}`).join(" | ");
      const photosJson = JSON.stringify(uploadedRides);

      let ok = false;
      if (editId) {
        const res = await post("updateApply", {
          id: editId,
          phone: auth.phone,
          pin: auth.pin,
          newPin: hasPin ? "" : pin,
          values: {
            name: cleanName,
            phone: cleanPhone,
            car: carSummary,
            area: "Chennai",
            mods: modsSummary,
            photos: photosJson,
          },
        });
        ok = Boolean(res);
      } else {
        const reply = hasApi ? await apply({ row: [appId, cleanName, cleanPhone, carSummary, "Chennai", modsSummary, photosJson], pin }) : "";
        if (reply === "exists") {
          setRegistered(true);
          setBusy(false);
          return;
        }
        ok = reply === "ok";
      }

      if (hasApi && !ok) {
        throw new Error("Couldn’t submit your application. Please try again.");
      }

      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ id: appId, phone: cleanPhone, hasPin: true }));
      } catch { /* ignore */ }

      setSubmittedId(appId);
      setAuth({ phone: cleanPhone, pin: hasPin ? auth.pin : pin });
      setHasPin(true);
      setEditId(appId);
      setRides(uploadedRides.map((v) => ({ ...emptyRide(), ...v })));
      notify?.(editId ? "Profile updated and sent to admins for review." : `Application sent! Your ID is ${appId}`);
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    }
    setBusy(false);
  }
  return (
    <Section className="!pt-10">
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Join Southside">
          Southside Motor Club is an exclusive community for luxury, sports, and supercar/superbike owners. Submit your machine(s) below—once approved by our admins, your garage goes live on the site and you’ll be added to our WhatsApp community.
        </PageHeader>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-line bg-card p-1" role="group" aria-label="What would you like to do?">
          {[["new", "New application"], ["edit", "Edit my profile"]].map(([key, label]) => (
            <button
              key={key} type="button" aria-pressed={mode === key}
              // A loaded profile belongs to "edit": going back to "new" starts with a blank form.
              onClick={() => {
                if (key === "new" && editId) {
                  setEditId(""); setName(""); setPhone(""); setRides([emptyRide()]); setHasPin(false); setSubmittedId(""); setLookupMsg("");
                }
                setError("");
                setMode(key);
              }}
              className="cursor-pointer rounded-full px-3 py-2.5 text-sm font-bold transition aria-pressed:bg-fg aria-pressed:text-bg"
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "edit" && (
        <form onSubmit={findMember} className="mb-8 rounded-2xl border border-line bg-card p-5 sm:p-6">
          <p className="font-display text-lg font-extrabold uppercase [font-stretch:110%]">
            Update your details or add a vehicle
          </p>
          <p className="mt-1 text-sm text-mute">
            Enter your WhatsApp number and PIN anytime, even months later, to update your details or add more vehicles.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Field
                label="WhatsApp Number" type="tel" required maxLength="20" placeholder="e.g. 9876543210"
                value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <Field
                label="4-digit PIN" type="password" required inputMode="numeric" pattern="[0-9]{4}" maxLength="4"
                autoComplete="off" value={lookupPin} onChange={(e) => setLookupPin(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={lookupBusy}>
              {lookupBusy ? "Checking…" : "Load my profile"}
            </Button>
          </div>
          <a
            href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Hi, I forgot my Southside profile PIN. My name is ")}`}
            target="_blank" rel="noopener" className="mt-3 inline-block text-sm text-mute underline hover:text-fg"
          >
            Forgot PIN? Message the admin on WhatsApp
          </a>
          {lookupMsg && (
            <p
              role="status"
              className={`mt-3 text-sm font-semibold ${
                /status:\s*approved/i.test(lookupMsg) ? "text-emerald-400" : "text-brand"
              }`}
            >
              {lookupMsg}
            </p>
          )}
        </form>

        )}

        {(mode === "new" || editId) && (
        <form onSubmit={submit} className="space-y-6">
          <div className="rounded-2xl border border-line bg-card p-5 sm:p-8">
            <h2 className="font-display mb-5 text-xl font-extrabold uppercase [font-stretch:110%]">
              Owner Details
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength="60"
                placeholder="e.g. Arjun Kumar"
              />
              <Field
                label="Phone No. (WhatsApp)"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                maxLength="20"
                placeholder="e.g. +91 98765 43210"
              />
              {!hasPin && (
                <div>
                  <Field
                    label="Choose a 4-digit PIN" type="password" required inputMode="numeric" pattern="[0-9]{4}" maxLength="4"
                    autoComplete="new-password" value={pin} onChange={(e) => setPin(e.target.value)}
                  />
                  <p className="mt-1.5 text-sm text-mute">You’ll use it with your number to edit your profile later.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {rides.map((r, idx) => (
              <div key={r.key} className="rounded-2xl border border-line bg-card p-5 sm:p-8">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-extrabold uppercase [font-stretch:110%]">
                    Vehicle #{idx + 1}
                  </h2>
                  {rides.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRide(idx)}
                      className="cursor-pointer text-sm font-bold text-brand hover:underline"
                    >
                      Remove vehicle
                    </button>
                  )}
                </div>

                <div className="grid gap-5">
                  <Field
                    label="Car or Bike (Make & Model)"
                    value={r.car}
                    onChange={(e) => updateRide(idx, { car: e.target.value })}
                    required
                    maxLength="80"
                    placeholder="e.g. Porsche 911 GT3 / BMW M340i"
                  />

                  <div>
                    <span className="mb-2 block text-sm font-semibold">Colour</span>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {COLORS.map(([hex, label]) => (
                        <button
                          key={hex}
                          type="button"
                          title={label}
                          onClick={() => updateRide(idx, { color: hex, colorName: label })}
                          className={`h-8 w-8 cursor-pointer rounded-full border-2 transition ${
                            r.color === hex ? "scale-110 border-fg ring-2 ring-brand" : "border-line"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label="Custom colour"
                        value={r.color}
                        onChange={(e) => updateRide(idx, { color: e.target.value })}
                        className="h-8 w-10 cursor-pointer border border-line bg-transparent p-0.5"
                      />
                    </div>
                    <input
                      type="text"
                      value={r.colorName}
                      onChange={(e) => updateRide(idx, { colorName: e.target.value })}
                      placeholder="Colour name (e.g. Guards Red, Miami Blue)"
                      maxLength="40"
                      className="mt-2 w-full rounded-sm border border-line bg-bg px-3 py-2 text-sm"
                    />
                  </div>

                  <Field
                    label="Modifications (One line about your build)"
                    value={r.mods}
                    onChange={(e) => updateRide(idx, { mods: e.target.value })}
                    maxLength="140"
                    placeholder="e.g. Stage 2 tune, Akrapovic exhaust, forged wheels (or Stock)"
                  />

                  <div>
                    {(r.preview || r.image) && (
                      <img
                        src={r.preview || r.image}
                        alt={r.car || "Vehicle preview"}
                        className="mb-3 h-40 w-64 rounded-sm border border-line bg-bg object-contain"
                      />
                    )}
                    <Field
                      label={`${r.image ? "Replace photo" : "Vehicle Photo"} (Max 20 MB attachment)`}
                      type="file"
                      accept="image/*"
                      required={!r.image}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        if (f.size > MAX_PHOTO_MB * 1024 * 1024) {
                          setError(`Photo is over ${MAX_PHOTO_MB} MB. Please pick a smaller image.`);
                          return;
                        }
                        setError("");
                        updateRide(idx, { file: f, preview: URL.createObjectURL(f) });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <Button type="button" onClick={addRide}>
              + Add another car / bike
            </Button>
          </div>

          {error && (
            <p role="alert" className="font-bold text-brand">
              {error}
            </p>
          )}

          {registered && (
            <div role="alert" className="rounded-2xl border border-brand/50 bg-brand/10 p-5">
              <p className="font-display text-lg font-extrabold uppercase">Already registered</p>
              <p className="mt-1 mb-4 text-sm text-fg/80">
                This WhatsApp number already has a profile. Use your PIN to edit it or add another vehicle.
              </p>
              <Button
                type="button" small fill
                onClick={() => { setLookupPhone(phone.trim()); setRegistered(false); setMode("edit"); window.scrollTo(0, 0); }}
              >
                Edit my profile
              </Button>
            </div>
          )}

          {submittedId && (
            <div role="status" className="rounded-sm border border-line bg-card p-5">
              <p className="font-display text-lg font-extrabold uppercase">Application Submitted</p>
              <p className="mt-1 text-sm text-mute">
                Your Application ID is <strong className="text-fg">{submittedId}</strong>. To edit your profile later, use your WhatsApp number and PIN. Once approved by our admins, your vehicle(s) will appear in the Garage!
              </p>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer rounded-sm bg-brand px-6 py-3 font-bold text-white uppercase transition hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Uploading & Submitting…" : editId ? "Save & Re-submit for Approval" : "Submit Application"}
            </button>
          </div>
        </form>
        )}

        <p className="mt-8 rounded-2xl border border-line p-5 text-sm leading-relaxed text-mute">
          <strong className="text-fg">Your privacy:</strong> Your name, car details and photos appear in our garage once approved. Your WhatsApp
          number is never shown on the website and is used by club admins to contact you. To have your details removed,{" "}
          <a href={`https://wa.me/${ADMIN_WHATSAPP}`} target="_blank" rel="noopener" className="font-bold text-fg underline">message the admin on WhatsApp</a>.
        </p>
      </div>
    </Section>
  );
}
