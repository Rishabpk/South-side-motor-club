import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Field, Select } from "../components/ui";
import { adminCall } from "../lib/api";
import { photoCount, prettyDate, sized, toAlbums } from "../lib/gallery";
import { compress } from "../lib/image";
import CreditFields, { readCredits } from "./CreditFields";
import { uploadToCloudinary } from "./Panel";

// Photos for the Drives and Meets galleries, grouped by event.
export default function GalleryPanel({ session, onLogout }) {
  const [albums, setAlbums] = useState(null);
  const [kind, setKind] = useState("Drive");
  const [pick, setPick] = useState(""); // id of an existing event, "" = new one
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const [credits, setCredits] = useState([""]);
  const [editing, setEditing] = useState(null); // { id, picked, values }: the photos ticked for crediting
  const [avatars, setAvatars] = useState({});
  const formRef = useRef(null);

  const call = useCallback(async (body) => {
    const r = await adminCall({ name: session.name, code: session.code, ...body });
    if (r.error === "auth") onLogout();
    if (r.error === "bad tab") throw new Error("The Google script is out of date. Paste the new backend/Code.gs and deploy a new version.");
    if (!r.ok) throw new Error("Something went wrong. Try again.");
    return r;
  }, [session, onLogout]);

  const load = useCallback(async () => {
    try {
      const r = await call({ op: "listPhotos" });
      setAlbums(toAlbums(r.rows));
      setAvatars(r.avatars || {});
    }
    catch (err) { setError(err.message); }
  }, [call]);
  useEffect(() => { load(); }, [load]);

  const existing = albums?.filter((a) => a.type === kind) ?? [];
  const chosen = existing.find((a) => a.id === pick);

  // Shrinks and uploads the chosen files, then adds them to one event. Returns true if any were added.
  async function addPhotos(files, { type, name, date }, names) {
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
        const r = await call({ op: "addPhotos", kind: type, album: name, date, urls, credits: names.join(" ") });
        added = true;
        setDone(`${photoCount(urls.length)} added to “${name}”.`);
        await load();
        if (names.length && !r.credits) setError("Photos added, but the credits weren’t saved. Paste the new backend/Code.gs and deploy a new version.");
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
    let names;
    try { names = readCredits(credits); } catch (err) { return setError(err.message); }
    if (await addPhotos([...form.elements.photos.files], { type: kind, name, date }, names)) {
      form.reset();
      setPick("");
      setCredits([""]);
    }
  }

  async function remove(urls, question) {
    if (!window.confirm(question)) return;
    setError("");
    setDone("");
    try { await call({ op: "deletePhotos", urls }); await load(); }
    catch (err) { setError(err.message); }
  }

  async function saveCredits(album) {
    setError("");
    setDone("");
    try {
      const r = await call({ op: "setCredits", urls: editing.picked, credits: readCredits(editing.values).join(" ") });
      if (!r.credits) throw new Error("Couldn’t save the credits.");
      setEditing(null);
      setDone(`Credits saved for ${photoCount(editing.picked.length)}.`);
      await load();
    } catch (err) { setError(err.message); }
  }

  async function saveAvatar(username, file) {
    setError("");
    setDone("");
    setProgress("Uploading picture…");
    try {
      const url = await uploadToCloudinary(await compress(file, 400, 0.85), "image");
      await call({ op: "setAvatar", username, url });
      setDone(`Picture saved for @${username}.`);
      await load();
    } catch (err) { setError(err.message); }
    setProgress("");
  }
  const photographers = [...new Set((albums ?? []).flatMap((a) => Object.values(a.credits).flat()))];

  // Ticking photos fills the boxes with their current credits, until the admin starts typing.
  function pickPhotos(album, picked) {
    const names = [...new Set(picked.flatMap((p) => album.credits[p]))];
    setEditing((e) => ({ ...e, picked, values: e.typed ? e.values : names.length ? names : [""] }));
  }
  const toggle = (album, photo) =>
    pickPhotos(album, editing.picked.includes(photo) ? editing.picked.filter((x) => x !== photo) : [...editing.picked, photo]);

  return (
    <div>
      <form ref={formRef} onSubmit={submit} className="scroll-mt-24 mb-8 grid gap-4 rounded-2xl border border-line bg-card p-5 sm:grid-cols-2">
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
          <CreditFields values={credits} onChange={setCredits} />
          <p className="mt-2 text-sm text-mute">These are credited on every photo in this upload. Upload each photographer’s photos separately to credit them individually.</p>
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
      {photographers.length > 0 && (
        <div className="mb-5 rounded-2xl border border-line bg-card p-5">
          <h3 className="font-display text-xl font-extrabold">Photographer pictures</h3>
          <p className="mt-1 mb-4 text-sm text-mute">Add their Instagram profile photo (a screenshot cropped to the picture works). Once per person.</p>
          <div className="grid gap-3">
            {photographers.map((n) => (
              <div key={n} className="flex items-center gap-3">
                {avatars[n]
                  ? <img src={sized(avatars[n], 100)} alt="" className="h-10 w-10 rounded-full object-cover" />
                  : <span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white uppercase">{n.charAt(0)}</span>}
                <span className="min-w-0 flex-1 truncate font-bold">@{n}</span>
                <Button as="label" small className={progress ? "pointer-events-none opacity-50" : ""}>
                  {avatars[n] ? "Change" : "Add picture"}
                  <input
                    type="file" accept="image/*" className="sr-only" aria-label={`Picture for ${n}`}
                    onChange={async (e) => {
                      const input = e.target;
                      if (input.files[0]) await saveAvatar(n, input.files[0]);
                      input.value = "";
                    }}
                  />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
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
              <Button small disabled={Boolean(progress)} onClick={() => { setKind(a.type); setPick(a.id); setCredits([""]); formRef.current.scrollIntoView({ behavior: "smooth" }); }}>
                ＋ Add photos
              </Button>
              <Button small onClick={() => setEditing(editing?.id === a.id ? null : { id: a.id, picked: [], values: [""] })}>
                {editing?.id === a.id ? "Cancel selecting" : "Add / edit credits"}
              </Button>
              <Button small onClick={() => remove(a.photos, `Delete the whole event “${a.name}” and its ${photoCount(a.photos.length)}?`)}>Delete event</Button>
            </span>
          </div>
          {editing?.id === a.id && (
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <p className="font-bold">Tap the photos you want to credit.</p>
              <Button small onClick={() => pickPhotos(a, editing.picked.length === a.photos.length ? [] : a.photos)}>
                {editing.picked.length === a.photos.length ? "Clear all" : "Select all"}
              </Button>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
            {a.photos.map((p, i) => (
              <div key={p} className="relative">
                <img src={sized(p, 300)} alt="" loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
                {editing?.id === a.id && (
                  <button
                    type="button" aria-pressed={editing.picked.includes(p)} aria-label={`Select photo ${i + 1}`} onClick={() => toggle(a, p)}
                    className={`absolute inset-x-0 top-0 aspect-square cursor-pointer rounded-lg ${editing.picked.includes(p) ? "shadow-[0_0_16px_4px] shadow-brand ring-4 ring-brand" : "bg-black/40"}`}
                  >
                    {editing.picked.includes(p) && <span className="absolute top-1 left-1 grid h-7 w-7 place-items-center rounded-full bg-brand font-bold text-white">✓</span>}
                  </button>
                )}
                {a.credits[p].length > 0 && <p className="mt-1 truncate text-xs text-mute">{a.credits[p].map((n) => `@${n}`).join(" ")}</p>}
                {editing?.id !== a.id && <button
                  type="button" aria-label={`Delete photo ${i + 1}`} onClick={() => remove([p], "Delete this photo?")}
                  className="absolute top-1 right-1 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/75 text-white hover:bg-brand"
                >
                  ×
                </button>}
              </div>
            ))}
          </div>
          {editing?.id === a.id && editing.picked.length > 0 && (
            <div className="sticky bottom-3 z-10 mt-4 max-h-[60vh] overflow-y-auto rounded-xl border-2 border-brand bg-card p-4 shadow-2xl">
              <p className="mb-3 font-bold">{photoCount(editing.picked.length)} selected</p>
              <CreditFields values={editing.values} onChange={(values) => setEditing({ ...editing, values, typed: true })} />
              <p className="my-3 text-sm text-mute">This replaces the credits on the selected photos only. Leave the box empty to remove credits.</p>
              <Button small fill onClick={() => saveCredits(a)}>Save credits</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
