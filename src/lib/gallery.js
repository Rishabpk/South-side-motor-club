import { safeUrl } from "./format";

export const KINDS = {
  drives: { type: "Drive", title: "Drives and cruises", short: "Drives", blurb: "Early starts, open roads and everyone rolling out together." },
  meets: { type: "Meet", title: "Car meets and events", short: "Meets", blurb: "Parked up, bonnets open and the whole crowd talking cars." },
};

// A short, stable id so each event album has its own link, whatever language its name is in.
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7).toString(36);

// Accepts an Instagram profile link, "@name" or "name". Returns the username, or "" if it isn't a profile.
export function instaName(text) {
  let s = String(text || "").trim();
  const link = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(.+)$/i.exec(s);
  if (link) s = link[1].split(/[?#]/)[0].replace(/\/+$/, "");
  s = s.replace(/^@/, "").toLowerCase();
  return /^[a-z0-9._]{1,30}$/.test(s) && !["p", "reel", "reels", "stories", "explore"].includes(s) ? s : "";
}

export const instaUrl = (name) => `https://www.instagram.com/${name}/`;

// Groups sheet rows (one per photo) into event albums, newest event first.
export function toAlbums(rows) {
  const albums = new Map();
  rows.forEach((r) => {
    const image = safeUrl(r.image);
    if (!image) return;
    const [type, name, date] = [String(r.type), String(r.album || ""), String(r.date || "").slice(0, 10)];
    const key = `${type}|${name}|${date}`;
    if (!albums.has(key)) albums.set(key, { id: hash(key), type, name, date, photos: [], credits: {}, avatars: {} });
    albums.get(key).photos.push(image);
    Object.entries(r.avatars || {}).forEach(([n, url]) => { albums.get(key).avatars[n] = safeUrl(url); });
    albums.get(key).credits[image] = String(r.credits || "").split(/\s+/).map(instaName).filter(Boolean);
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
