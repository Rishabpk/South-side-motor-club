import { useState } from "react";
import { get, hasApi, post } from "../lib/api";
import { formValues, rid } from "../lib/format";
import { Button, Field, H2, Section } from "./ui";

export default function Apply({ notify }) {
  const [busy, setBusy] = useState(false);
  const [id, setId] = useState("");
  const [result, setResult] = useState("");

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = formValues(form);
    const appId = `DR-${rid(6)}`;
    setBusy(true);
    const ok = await post("apply", [appId, v.name, v.phone, v.car, v.area, v.mods, v.photos]);
    setBusy(false);
    if (hasApi && !ok) return notify("Couldn’t send your application. Try again.");
    form.reset();
    setId(appId);
    notify(hasApi ? `Application sent. Your ID is ${appId}` : `Demo mode: not recorded. ID ${appId}`);
  }

  async function check() {
    const code = id.trim().toUpperCase();
    if (!code) return;
    if (!hasApi) return setResult("Status checks work once the club’s sheet is connected.");
    try {
      const d = await get(`action=status&id=${encodeURIComponent(code)}`);
      if (d.status === "unknown") setResult(`No application found with ID ${code}.`);
      else if (d.status === "pending") setResult(`Application ${code} is with the admins. Check back soon.`);
      else setResult(`${d.status === "approved" ? "You’re approved. " : ""}${d.message || ""}`);
    } catch {
      setResult("Couldn’t check right now. Try again in a moment.");
    }
  }

  return (
    <Section id="join" className="border-t-2 border-fg">
      <div className="grid gap-10 md:grid-cols-[1fr_1.3fr]">
        <div>
          <H2>Join the drives</H2>
          <p className="text-mute">Send your details and the admins will review your car. Keep your application ID to check the result.</p>
          <div className="mt-6 grid gap-3">
            <Field label="Already applied? Application ID" value={id} onChange={(e) => setId(e.target.value)} maxLength="12" placeholder="DR-XXXXXX" />
            <Button type="button" onClick={check} className="justify-self-start">Check status</Button>
            <p role="status">{result}</p>
          </div>
        </div>
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Name" name="name" required maxLength="50" />
          <Field label="Phone number" name="phone" type="tel" required maxLength="20" />
          <Field label="Car (make, model, year)" name="car" required maxLength="60" />
          <Field label="Area in Chennai" name="area" required maxLength="40" />
          <Field label="Modifications" name="mods" rows="3" maxLength="300" placeholder="Or “stock”" />
          <Field label="Link to photos (Instagram post or Google Drive)" name="photos" maxLength="200" />
          <Button fill type="submit" disabled={busy}>Send application</Button>
        </form>
      </div>
    </Section>
  );
}
