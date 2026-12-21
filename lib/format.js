export const inr = (n) => (n > 0 ? `₹${Number(n).toLocaleString("en-IN")}` : "Free");

// Event dates should be plain text like "Tue, 22 Dec 2026, 7:00 PM". If a raw sheet timestamp still arrives
// (e.g. "2026-12-22T13:30:00.000Z"), it is shown as readable Chennai time instead of the raw value.
export function formatWhen(w) {
  const text = String(w ?? "").trim().replace(/^["']+|["']+$/g, "");
  if (!/^\d{4}-\d\d-\d\d[T ]/.test(text)) return text;
  const hasZone = /(Z|[+-]\d\d:?\d\d)$/.test(text);
  const d = new Date(hasZone ? text : `${text.replace(" ", "T")}Z`); // no zone given = already Chennai wall time
  if (Number.isNaN(d.getTime())) return text;
  if (d.getUTCFullYear() < 1950) return ""; // a time-only sheet cell: the time can't be read reliably here
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: hasZone ? "Asia/Kolkata" : "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric",
      hour: "numeric", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(d).map((x) => [x.type, x.value])
  );
  const day = `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
  if (+p.hour === 0 && +p.minute === 0) return day;
  return `${day}, ${+p.hour % 12 || 12}:${p.minute} ${+p.hour < 12 ? "AM" : "PM"}`;
}

// Sheet content is untrusted, so only https links and plain hex colours are accepted.
export const safeUrl = (u) => (/^https:\/\//.test(u) ? String(u) : "");
export const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#c9231f");

export function rid(n) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => chars[b % chars.length]).join("");
}

// Reads a submitted form into a trimmed plain object.
export const formValues = (form) =>
  Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
