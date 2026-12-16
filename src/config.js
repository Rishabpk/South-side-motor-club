// Everything club-specific lives here, so the components stay generic.
export const API_URL = import.meta.env.VITE_API_URL ?? "";
export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL ?? "";
// Background video for the hero. Put the file in /public and set its name, e.g. VITE_HERO_VIDEO=hero.mp4. Set it empty to turn the video off.
export const HERO_VIDEO = import.meta.env.VITE_HERO_VIDEO ?? "hero.mp4";
export const INSTAGRAM = "https://www.instagram.com/southsidemotorclub";

// Optional features. Ticketing is off until you set VITE_TICKETING=true in .env.
export const FEATURES = { ticketing: import.meta.env.VITE_TICKETING === "true" };

// Shown in demo mode, and until the sheet loads. After setup, manage events from the Admin page.
export const FALLBACK_EVENTS = [
  { title: "Sunrise drive", kind: "Drive", when: "Date announced on Instagram", where: "Meeting point shared on Instagram", price: 0, url: "" },
  { title: "Monthly car meet", kind: "Car meet", when: "Date announced on Instagram", where: "Chennai", price: 0, url: "" },
];

export const ABOUT = [
  { title: "Drives and cruises", text: "Wake up early, meet at the starting point and roll out together. Sunrise runs, long cruises and the odd surprise route." },
  { title: "Car meets and events", text: "Open meets where owners park up, talk shop and meet the rest of the city’s car crowd." },
];
