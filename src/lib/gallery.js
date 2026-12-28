import { safeUrl } from "./format";

export const KINDS = {
  drives: { type: "Drive", title: "Drives and cruises", short: "Drives", blurb: "Early starts, open roads and everyone rolling out together." },
  meets: { type: "Meet", title: "Car meets and events", short: "Meets", blurb: "Parked up, bonnets open and the whole crowd talking cars." },
};

// A short, stable id so each event album has its own link, whatever language its name is in.
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7).toString(36);

// Groups sheet rows (one per photo) into event albums, newest event first.
export function toAlbums(rows) {
  const albums = new Map();
  rows.forEach((r) => {
    const image = safeUrl(r.image);
    if (!image) return;
    const [type, name, date] = [String(r.type), String(r.album || ""), String(r.date || "").slice(0, 10)];
    const key = `${type}|${name}|${date}`;
    if (!albums.has(key)) albums.set(key, { id: hash(key), type, name, date, photos: [] });
    albums.get(key).photos.push(image);
  });
  return [...albums.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export function prettyDate(date) {
  const d = new Date(`${date}T00:00:00`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

// Asks Cloudinary for a smaller copy, so pages of photos load quickly.
export const sized = (url, width) => url.replace("/image/upload/", `/image/upload/c_limit,w_${width},q_auto,f_auto/`);

export const photoCount = (n) => `${n} photo${n === 1 ? "" : "s"}`;
