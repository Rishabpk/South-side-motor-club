import { safeUrl } from "./format";

// Old events may say "CAR MEET" etc. Anything mentioning "drive" is a Drive, everything else is a Meet.
export const eventType = (kind) => (/drive/i.test(String(kind ?? "")) ? "Drive" : "Meet");

const point = (name, link) => ({ name: String(name || ""), link: safeUrl(link) });

const slugify = (text, idx) => {
  const clean = String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean ? `${clean}-${idx + 1}` : `event-${idx + 1}`;
};

// Turns raw sheet rows into the shape the site uses. The sheet is untrusted, so every link is checked.
export const toEvents = (rows) =>
  rows.map((r, idx) => ({
    id: String(r.id || "").trim() || slugify(r.title, idx),
    title: String(r.title),
    kind: eventType(r.kind),
    when: r.when,
    price: Number(r.price) || 0,
    area: String(r.area || ""),
    description: String(r.description || ""),
    image: safeUrl(r.image),
    video: safeUrl(r.video),
    // Meet: the venue. Drive: the meeting point.
    place: point(r.where, r.url),
    start: point(r.start_name, r.start_link),
    end: point(r.end_name, r.end_link),
  }));
