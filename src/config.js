// Everything club-specific lives here, so the components stay generic.
export const API_URL = "https://script.google.com/macros/s/AKfycbyPalGSFge81Yr1lYAK_g2lT_YBF6A-tCTth8SEjOtV1WFUlFF4s_4_P66g5P_eNHMFFg/exec";
export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL ?? "";

// Background video for the hero. Put the file in /public and set its name, e.g. VITE_HERO_VIDEO=hero.mp4. Set it empty to turn the video off.
export const HERO_VIDEO = import.meta.env.VITE_HERO_VIDEO ?? "hero.mp4";
// Members who forget their PIN message this number. It is public. Country code first, digits only.
export const ADMIN_WHATSAPP = "919962646586";
export const INSTAGRAM = "https://www.instagram.com/southsidemotorclub";

// Optional features.
export const FEATURES = { ticketing: false };

export const ABOUT = [
  { title: "Drives and cruises", text: "Wake up early, meet at the starting point and roll out together. Sunrise runs, long cruises and the odd surprise route." },
  { title: "Car meets and events", text: "Open meets where owners park up, talk shop and meet the rest of the city’s car crowd." },
];

