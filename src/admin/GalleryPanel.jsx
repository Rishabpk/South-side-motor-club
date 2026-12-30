import { useCallback, useEffect, useState } from "react";
import { Button, Field, Select } from "../components/ui";
import { adminCall } from "../lib/api";
import { photoCount, prettyDate, sized, toAlbums } from "../lib/gallery";
import { compress } from "../lib/image";
import { uploadToCloudinary } from "./Panel";

// Photos for the Drives and Meets galleries, grouped by event.
export default function GalleryPanel({ session, onLogout }) {
  const [albums, setAlbums] = useState(null);
  const [kind, setKind] = useState("Drive");
  const [pick, setPick] = useState(""); // id of an existing event, "" = new one
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const call = useCallback(async (body) => {
    const r = await adminCall({ name: session.name, code: session.code, ...body });
    if (r.error === "auth") onLogout();
    if (r.error === "bad tab") throw new Error("The Google script is out of date. Paste the new backend/Code.gs and deploy a new version.");
    if (!r.ok) throw new Error("Something went wrong. Try again.");
    return r;
  }, [session, onLogout]);

  const load = useCallback(async () => {
    try { setAlbums(toAlbums((await call({ op: "listPhotos" })).rows)); }
    catch (err) { setError(err.message); }
  }, [call]);
  useEffect(() => { load(); }, [load]);

  const existing = albums?.filter((a) => a.type === kind) ?? [];
  const chosen = existing.find((a) => a.id === pick);

  // Shrinks and uploads the chosen files, then adds them to one event. Returns true if any were added.
  async function addPhotos(files, { type, name, date }) {
    setError("");
    setDone("");
    const urls = [];
    let failed = "";
    let added = false;
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      try { urls.push(await uploadToCloudinary(await compress(file, 2000, 0.85), "image")); }
      catch { failed += `${failed ? ", " : ""}${file.name}`; }
    }
    try {
      if (urls.length) {
        await call({ op: "addPhotos", kind: type, album: name, date, urls });
        added = true;
        setDone(`${photoCount(urls.length)} added to “${name}”.`);
        await load();
      }
      if (failed) setError(`Couldn’t upload: ${failed}. Use JPG or PNG photos.`);
    } catch (err) {
      setError(err.message);
    }
    setProgress("");
    return added;
  }

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = chosen ? chosen.name : form.elements.album.value.trim();
    const date = chosen ? chosen.date : form.elements.date.value;
    if (!name) return setError("Give the event a name.");
    if (await addPhotos([...form.elements.photos.files], { type: kind, name, date })) {
      form.reset();
      setPick("");
    }
  }

  async function remove(urls, question) {
    if (!window.confirm(question)) return;
    setError("");
    setDone("");
    try { await call({ op: "deletePhotos", urls }); await load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <div>
      <form onSubmit={submit} className="mb-8 grid gap-4 rounded-2xl border border-line bg-card p-5 sm:grid-cols-2">
        <h3 className="font-display text-xl font-extrabold sm:col-span-2">Add event photos</h3>
        <Select label="Gallery" value={kind} onChange={(e) => { setKind(e.target.value); setPick(""); }}>
          <option value="Drive">Drives and cruises</option>
          <option value="Meet">Car meets and events</option>
        </Select>
        <Select label="Event" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">＋ New event</option>
          {existing.map((a) => <option key={a.id} value={a.id}>{a.name} ({prettyDate(a.date)})</option>)}
        </Select>
        {!chosen && (
          <>
            <Field label="Event name" name="album" required maxLength="80" placeholder="Sunrise run to ECR" />
            <Field label="Event date" name="date" type="date" required />
          </>
        )}
        <div className="sm:col-span-2">
          <Field label="Photos (select as many as you like; the first one becomes the cover)" name="photos" type="file" accept="image/*" multiple required />
        </div>
        <div className="sm:col-span-2">
          <Button fill type="submit" disabled={Boolean(progress) || !albums}>{progress || "Upload photos"}</Button>
        </div>
      </form>

      {/* Stays in view, so it can be read after adding photos to an event further down. */}
      <div className="sticky top-20 z-10">
        {progress && <p className="mb-4 rounded-xl border border-line bg-card px-4 py-3 font-bold">{progress}</p>}
        {error && <p role="alert" className="mb-4 rounded-xl border border-line bg-card px-4 py-3 font-bold text-brand">{error}</p>}
        {done && <p role="status" className="mb-4 rounded-xl border border-line bg-card px-4 py-3 font-bold text-emerald-400">{done}</p>}
      </div>
      {!albums && !error && <p className="text-mute">Loading…</p>}
      {albums?.length === 0 && <p className="text-mute">No photos yet.</p>}
      {albums?.map((a) => (
        <div key={a.id} className="mb-5 rounded-2xl border border-line bg-card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-bold break-words">{a.name}</p>
              <p className="text-sm text-mute">{a.type} · {prettyDate(a.date)} · {photoCount(a.photos.length)}</p>
            </div>
            <span className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
              <Button as="label" small className={`focus-within:border-fg ${progress ? "pointer-events-none opacity-50" : ""}`}>
                ＋ Add photos
                <input
                  type="file" accept="image/*" multiple className="sr-only" disabled={Boolean(progress)} aria-label={`Add photos to ${a.name}`}
                  onChange={async (e) => {
                    const input = e.target;
                    if (input.files.length) await addPhotos([...input.files], a);
                    input.value = "";
                  }}
                />
              </Button>
              <Button small onClick={() => remove(a.photos, `Delete the whole event “${a.name}” and its ${photoCount(a.photos.length)}?`)}>Delete event</Button>
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
            {a.photos.map((p, i) => (
              <div key={p} className="relative">
                <img src={sized(p, 300)} alt="" loading="lazy" className="aspect-square w-full rounded-lg bg-bg object-contain" />
                <button
                  type="button" aria-label={`Delete photo ${i + 1}`} onClick={() => remove([p], "Delete this photo?")}
                  className="absolute top-1 right-1 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/75 text-white hover:bg-brand"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
