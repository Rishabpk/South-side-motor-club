import { useState } from "react";
import { Button, Field } from "../components/ui";
import { adminCall, hasApi } from "../lib/api";
import { formValues } from "../lib/format";

export default function Login({ onLogin }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!hasApi) return <p className="text-mute">Admin sign-in works once the club’s Google Sheet is connected. See the README.</p>;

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
    <form onSubmit={submit} className="grid max-w-md gap-4">
      <Field label="Your name" name="name" required maxLength="40" autoComplete="name" />
      <Field label="Admin code" name="code" type="password" required autoComplete="current-password" />
      {error && <p role="alert" className="font-bold text-brand">{error}</p>}
      <Button fill type="submit" disabled={busy}>{busy ? "Checking…" : "Sign in"}</Button>
    </form>
  );
}
