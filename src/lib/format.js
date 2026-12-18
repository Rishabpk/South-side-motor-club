export const inr = (n) => (n > 0 ? `₹${Number(n).toLocaleString("en-IN")}` : "Free");

export const formatWhen = (w) =>
  /^\d{4}-\d\d-\d\dT/.test(String(w))
    ? new Date(w).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : String(w ?? "");

// Sheet content is untrusted, so only https links, local /paths, and plain hex colours are accepted.
export const safeUrl = (u) => (/^(https:\/\/|\/[a-zA-Z0-9_./-]+$)/.test(String(u ?? "")) ? String(u) : "");
export const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#c9231f");

export function rid(n) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => chars[b % chars.length]).join("");
}

// Reads a submitted form into a trimmed plain object.
export const formValues = (form) =>
  Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
