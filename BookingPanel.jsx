import { useState } from "react";
import { hasApi, post } from "../lib/api";
import { formValues, inr, rid } from "../lib/format";
import { Button, Field } from "./ui";

export default function BookingPanel({ event, onClose, onBooked, notify }) {
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const total = event.price * qty;

  async function submit(e) {
    e.preventDefault();
    const { name, phone } = formValues(e.currentTarget);
    const code = `SS-${rid(6)}`;
    setBusy(true);
    const ok = await post("booking", [code, event.title, qty, name, phone, total]);
    setBusy(false);
    if (hasApi && !ok) return notify("Couldn’t reach the club. Try again.");
    onBooked({ code, event: event.title, qty, total });
    notify(hasApi ? `Booked. Your code is ${code}` : `Demo mode: not recorded. Code ${code}`);
  }

  return (
    <div className="mt-6 border-2 border-fg bg-card p-5" role="region" aria-label="Book tickets">
      <h3 className="font-display mb-4 text-2xl font-extrabold">{event.title}</h3>
      <form onSubmit={submit} className="grid max-w-md gap-4">
        <Field
          label="Number of tickets"
          type="number" min="1" max="10" value={qty} required
          onChange={(e) => setQty(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
        />
        <Field label="Name" name="name" required maxLength="50" autoFocus />
        <Field label="Phone number" name="phone" type="tel" required maxLength="20" />
        <p className="font-bold">{event.price ? `Total: ${inr(total)}` : "This event is free."}</p>
        <div className="flex gap-3">
          <Button fill type="submit" disabled={busy}>Book tickets</Button>
          <Button type="button" onClick={onClose}>Close</Button>
        </div>
      </form>
    </div>
  );
}
