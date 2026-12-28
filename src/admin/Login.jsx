import { useState } from "react";
import { Button, Field } from "../components/ui";
import { adminCall, hasApi } from "../lib/api";
import { formValues } from "../lib/format";

const Lock = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

export default function Login({ onLogin }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const { name, code } = formValues(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const r = await adminCall({ name, code, op: "login" });
      if (r.ok) return onLogin({ name, code });
      setError("That code isn’t right.");
    } catch {
      setError("Couldn’t reach the club’s sheet. Try again.");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto mt-6 max-w-md rounded-3xl border border-line bg-card p-8 shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)] md:mt-14 md:p-10">
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand/15 text-brand"><Lock /></span>
      <h1 className="font-display mt-5 text-3xl leading-none font-extrabold uppercase [font-stretch:115%]">Admin sign in</h1>
      <p className="mt-2 mb-7 text-mute">For club admins only.</p>
      {!hasApi ? (
        <p className="text-mute">Sign-in works once the club’s Google Sheet is connected. See the README.</p>
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Your name" name="name" required maxLength="40" autoComplete="name" />
          <Field label="Admin code" name="code" type="password" required autoComplete="current-password" />
          {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-400">{error}</p>}
          <Button fill type="submit" disabled={busy} className="mt-1 w-full">{busy ? "Checking…" : "Sign in"}</Button>
        </form>
      )}
    </div>
  );
}
