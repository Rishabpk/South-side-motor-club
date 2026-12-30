import { useCallback, useEffect, useState } from "react";
import { Button, Field } from "../components/ui";
import { HERO_VIDEO } from "../config";
import { adminCall, get } from "../lib/api";
import { safeUrl } from "../lib/format";
import { MAX_VIDEO_MB } from "../lib/image";
import { uploadToCloudinary } from "./Panel";

// Changes the video playing behind the headline on the home page.
export default function HeroPanel({ session, onLogout }) {
  const [url, setUrl] = useState(null); // null = loading, "" = built-in video
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await get("action=hero");
      if (typeof r?.url !== "string") return setError("The Google script is out of date. Paste the new backend/Code.gs and deploy a new version.");
      setUrl(safeUrl(r.url));
    } catch {
      setError("Couldn’t reach the sheet. Try again.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function setHero(next) {
    const r = await adminCall({ name: session.name, code: session.code, op: "setHero", url: next });
    if (r.error === "auth") return onLogout();
    if (!r.ok) throw new Error("Couldn’t save the video. Try again.");
    setUrl(next);
    setDone(next ? "New video is live on the website." : "The original video is back on the website.");
  }

  async function run(task) {
    setBusy(true);
    setError("");
    setDone("");
    try { await task(); } catch (err) { setError(err?.message || "Something went wrong. Try again."); }
    setBusy(false);
  }

  function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.elements.video.files[0];
    run(async () => {
      if (file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`That video is over ${MAX_VIDEO_MB} MB. Use a shorter or smaller clip.`);
      await setHero(await uploadToCloudinary(file, "video"));
      form.reset();
    });
  }

  const current = url || (HERO_VIDEO ? `${import.meta.env.BASE_URL}${HERO_VIDEO}` : "");

  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <h3 className="font-display text-xl font-extrabold">Home page background video</h3>
      {url !== null && (
        <>
          <p className="mt-1 mb-4 text-sm text-mute">{url ? "Showing your uploaded video." : "Showing the original video."}</p>
          {current && <video key={current} src={current} className="mb-4 aspect-video w-full max-w-xl rounded-sm border border-line object-cover" autoPlay loop muted playsInline />}
          <form onSubmit={submit} className="grid gap-4">
            <Field label={`New video (MP4 or WebM, max ${MAX_VIDEO_MB} MB)`} name="video" type="file" accept="video/mp4,video/webm" required />
            <p className="text-sm text-mute">Best: a 10 to 20 second landscape clip, 720p, under 4 MB. It plays without sound.</p>
            <div className="flex flex-wrap gap-3">
              <Button fill type="submit" disabled={busy}>{busy ? "Please wait…" : "Upload and publish"}</Button>
              {url && <Button type="button" disabled={busy} onClick={() => run(() => setHero(""))}>Use original video</Button>}
            </div>
          </form>
        </>
      )}
      {error && <p role="alert" className="mt-4 font-bold text-brand">{error}</p>}
      {done && <p role="status" className="mt-4 font-bold text-emerald-400">{done}</p>}
    </div>
  );
}
